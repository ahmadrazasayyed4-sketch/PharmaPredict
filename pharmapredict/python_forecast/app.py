"""
PharmaPredict – Forecasting Service
Uses statsmodels Exponential Smoothing (Holt-Winters) for time-series forecasting.
Produces the same output format as the previous Prophet implementation.
Runs on port 5001.
"""

import os
import warnings
warnings.filterwarnings('ignore')

from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from bson import ObjectId
from datetime import datetime, timedelta
import pandas as pd
import numpy as np
from statsmodels.tsa.holtwinters import ExponentialSmoothing
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

MONGO_URI = os.environ.get('MONGO_URI', 'mongodb://localhost:27017/pharmapredict')


def get_db():
    client = MongoClient(MONGO_URI)
    db_name = MONGO_URI.split('/')[-1].split('?')[0]
    return client[db_name]


# ── Health check ───────────────────────────────────────────────────────────────
@app.route('/health', methods=['GET'])
def health():
    try:
        db = get_db()
        db.command('ping')
        return jsonify({'status': 'ok', 'message': 'Forecast Service running', 'db': 'connected'})
    except Exception as e:
        return jsonify({'status': 'ok', 'message': 'Forecast Service running', 'db': str(e)}), 200


# ── List medicines with sales ──────────────────────────────────────────────────
@app.route('/medicines', methods=['GET'])
def list_medicines():
    try:
        db = get_db()
        pipeline = [
            {'$unwind': '$medicines'},
            {'$group': {'_id': '$medicines.medicine'}}
        ]
        sold_ids = [doc['_id'] for doc in db.sales.aggregate(pipeline)]

        if not sold_ids:
            medicines = list(db.medicines.find({}, {'_id': 1, 'name': 1, 'category': 1, 'genericName': 1}))
        else:
            medicines = list(db.medicines.find(
                {'_id': {'$in': sold_ids}},
                {'_id': 1, 'name': 1, 'category': 1, 'genericName': 1}
            ))

        result = [
            {
                'id': str(m['_id']),
                'name': m.get('name', ''),
                'genericName': m.get('genericName', ''),
                'category': m.get('category', ''),
            }
            for m in medicines if m.get('name')
        ]
        return jsonify({'medicines': result})
    except Exception as e:
        logger.error(f'list_medicines error: {e}')
        return jsonify({'error': str(e)}), 500


# ── Forecast for one medicine ──────────────────────────────────────────────────
@app.route('/predict/<medicine_id>', methods=['GET'])
def predict(medicine_id):
    try:
        periods = int(request.args.get('periods', 30))
        periods = max(7, min(periods, 90))

        db = get_db()

        try:
            oid = ObjectId(medicine_id)
        except Exception:
            return jsonify({'error': 'Invalid medicine ID'}), 400

        medicine = db.medicines.find_one({'_id': oid}, {'name': 1, 'genericName': 1, 'category': 1})
        if not medicine:
            return jsonify({'error': 'Medicine not found'}), 404

        medicine_name = medicine.get('name', 'Unknown')

        # Aggregate daily sales
        pipeline = [
            {'$unwind': '$medicines'},
            {'$match': {'medicines.medicine': oid}},
            {'$project': {
                'date': {'$dateToString': {'format': '%Y-%m-%d', 'date': '$date'}},
                'quantity': '$medicines.quantity'
            }},
            {'$group': {
                '_id': '$date',
                'total_qty': {'$sum': '$quantity'}
            }},
            {'$sort': {'_id': 1}}
        ]
        rows = list(db.sales.aggregate(pipeline))

        if len(rows) == 0:
            return jsonify({
                'medicine': {'id': medicine_id, 'name': medicine_name},
                'insufficient': True,
                'message': f'No sales records found for {medicine_name}. Record some sales first.',
                'dataPoints': 0,
                'required': 3
            }), 200

        if len(rows) < 3:
            return jsonify({
                'medicine': {'id': medicine_id, 'name': medicine_name},
                'insufficient': True,
                'message': f'Only {len(rows)} day(s) of sales data for {medicine_name}. Need at least 3 days.',
                'dataPoints': len(rows),
                'required': 3,
                'existing': [{'date': r['_id'], 'quantity': r['total_qty']} for r in rows]
            }), 200

        # Build daily series with filled gaps
        df = pd.DataFrame([{'ds': r['_id'], 'y': float(r['total_qty'])} for r in rows])
        df['ds'] = pd.to_datetime(df['ds'])
        df = df.sort_values('ds').reset_index(drop=True)

        # Fill missing dates with 0
        full_range = pd.date_range(start=df['ds'].min(), end=df['ds'].max(), freq='D')
        df = df.set_index('ds').reindex(full_range, fill_value=0.0).reset_index()
        df.columns = ['ds', 'y']

        series = df['y'].values.astype(float)
        n = len(series)

        # Choose model based on data length
        try:
            if n >= 14:
                model = ExponentialSmoothing(
                    series,
                    trend='add',
                    seasonal='add' if n >= 14 else None,
                    seasonal_periods=7,
                    damped_trend=True
                )
            else:
                model = ExponentialSmoothing(series, trend='add', damped_trend=True)

            fit = model.fit(optimized=True, remove_bias=True)
            forecast_mean = fit.forecast(periods)

        except Exception:
            # Fallback: simple moving average
            window = min(7, n)
            avg = float(np.mean(series[-window:]))
            forecast_mean = np.array([avg] * periods)

        forecast_mean = np.maximum(0, forecast_mean)

        # Compute residuals for confidence interval
        fitted_vals = fit.fittedvalues if hasattr(fit, 'fittedvalues') else np.array([np.mean(series)] * n)
        residuals = series - fitted_vals
        rmse = float(np.sqrt(np.mean(residuals ** 2))) if len(residuals) > 0 else 1.0
        z = 1.28  # 80% CI

        # Build future dates
        last_date = df['ds'].max()
        future_dates = [last_date + timedelta(days=i + 1) for i in range(periods)]

        predictions = []
        total_predicted = 0.0
        for i, (fdate, fpred) in enumerate(zip(future_dates, forecast_mean)):
            scale = rmse * z * (1 + i * 0.01)  # widen CI slightly over time
            pred  = float(round(fpred, 2))
            lower = float(round(max(0, fpred - scale), 2))
            upper = float(round(fpred + scale, 2))
            total_predicted += pred
            predictions.append({
                'date':      fdate.strftime('%Y-%m-%d'),
                'predicted': pred,
                'lower':     lower,
                'upper':     upper
            })

        historical = [{'date': r['_id'], 'quantity': float(r['total_qty'])} for r in rows]

        avg_hist = float(np.mean([h['quantity'] for h in historical])) if historical else 0
        avg_pred = total_predicted / periods if periods else 0
        if avg_pred > avg_hist * 1.05:
            trend = 'increasing'
        elif avg_pred < avg_hist * 0.95:
            trend = 'decreasing'
        else:
            trend = 'stable'

        return jsonify({
            'medicine': {
                'id': medicine_id,
                'name': medicine_name,
                'genericName': medicine.get('genericName', ''),
                'category': medicine.get('category', '')
            },
            'insufficient': False,
            'historical': historical,
            'predictions': predictions,
            'summary': {
                'dataPoints': len(rows),
                'forecastDays': periods,
                'avgDailyHistorical': round(avg_hist, 2),
                'avgDailyPredicted': round(avg_pred, 2),
                'totalPredicted30Days': round(total_predicted, 0),
                'trend': trend,
                'trainedOn': df['ds'].max().strftime('%Y-%m-%d')
            }
        })

    except Exception as e:
        logger.error(f'predict error: {e}', exc_info=True)
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    port = int(os.environ.get('PORT', os.environ.get('FORECAST_PORT', 5001)))
    logger.info(f'Starting Forecast service on port {port}')
    app.run(host='0.0.0.0', port=port, debug=False)
