"""
PharmaPredict – Prophet Forecasting Service
Runs on port 5001 (separate from the Node.js backend on 5000)
Connects directly to the same MongoDB to read real sales data.
"""

import os
import warnings
warnings.filterwarnings('ignore')

from flask import Flask, request, jsonify
from flask_cors import CORS
from prophet import Prophet
import pandas as pd
from pymongo import MongoClient
from bson import ObjectId
from datetime import datetime, timedelta
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

# ── MongoDB connection ─────────────────────────────────────────────────────────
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
        return jsonify({'status': 'ok', 'message': 'Prophet Forecast Service running', 'db': 'connected'})
    except Exception as e:
        return jsonify({'status': 'ok', 'message': 'Prophet Forecast Service running', 'db': str(e)}), 200

# ── List medicines that have at least 1 sale ───────────────────────────────────
@app.route('/medicines', methods=['GET'])
def list_medicines():
    """
    Returns medicines that actually have sales history.
    Node.js /api/forecast/medicines proxies here.
    """
    try:
        db = get_db()

        # Aggregate all medicine IDs that appear in sales
        pipeline = [
            { '$unwind': '$medicines' },
            { '$group': { '_id': '$medicines.medicine' } }
        ]
        sold_ids = [doc['_id'] for doc in db.sales.aggregate(pipeline)]

        if not sold_ids:
            # Fall back: return all medicines so user can still browse
            medicines = list(db.medicines.find({}, {'_id': 1, 'name': 1, 'category': 1, 'genericName': 1}))
        else:
            medicines = list(db.medicines.find(
                {'_id': {'$in': sold_ids}},
                {'_id': 1, 'name': 1, 'category': 1, 'genericName': 1}
            ))

        result = []
        for m in medicines:
            result.append({
                'id': str(m['_id']),
                'name': m.get('name', ''),
                'genericName': m.get('genericName', ''),
                'category': m.get('category', ''),
            })

        return jsonify({'medicines': result})
    except Exception as e:
        logger.error(f'list_medicines error: {e}')
        return jsonify({'error': str(e)}), 500

# ── Forecast for one medicine ──────────────────────────────────────────────────
@app.route('/predict/<medicine_id>', methods=['GET'])
def predict(medicine_id):
    """
    GET /predict/<medicine_id>?periods=30
    Fetches all sales for the given medicine, trains Prophet, returns forecast.
    """
    try:
        periods = int(request.args.get('periods', 30))
        periods = max(7, min(periods, 90))  # clamp 7–90 days

        db = get_db()

        # Validate medicine exists
        try:
            oid = ObjectId(medicine_id)
        except Exception:
            return jsonify({'error': 'Invalid medicine ID'}), 400

        medicine = db.medicines.find_one({'_id': oid}, {'name': 1, 'genericName': 1, 'category': 1})
        if not medicine:
            return jsonify({'error': 'Medicine not found'}), 404

        medicine_name = medicine.get('name', 'Unknown')

        # Fetch all sales containing this medicine
        pipeline = [
            { '$unwind': '$medicines' },
            { '$match': { 'medicines.medicine': oid } },
            { '$project': {
                'date': { '$dateToString': { 'format': '%Y-%m-%d', 'date': '$date' } },
                'quantity': '$medicines.quantity'
            }},
            { '$group': {
                '_id': '$date',
                'total_qty': { '$sum': '$quantity' }
            }},
            { '$sort': { '_id': 1 } }
        ]

        rows = list(db.sales.aggregate(pipeline))

        if len(rows) == 0:
            return jsonify({
                'medicine': { 'id': medicine_id, 'name': medicine_name },
                'insufficient': True,
                'message': f'No sales records found for {medicine_name}. Record some sales first.',
                'dataPoints': 0,
                'required': 10
            }), 200

        if len(rows) < 10:
            return jsonify({
                'medicine': { 'id': medicine_id, 'name': medicine_name },
                'insufficient': True,
                'message': f'Only {len(rows)} day(s) of sales data found for {medicine_name}. Need at least 10 days to generate a reliable forecast.',
                'dataPoints': len(rows),
                'required': 10,
                'existing': [{'date': r['_id'], 'quantity': r['total_qty']} for r in rows]
            }), 200

        # Build DataFrame
        df = pd.DataFrame([{'ds': r['_id'], 'y': float(r['total_qty'])} for r in rows])
        df['ds'] = pd.to_datetime(df['ds'])
        df = df.sort_values('ds').reset_index(drop=True)

        # Fill missing dates with 0 (medicine not sold that day)
        date_range = pd.date_range(start=df['ds'].min(), end=df['ds'].max(), freq='D')
        df = df.set_index('ds').reindex(date_range, fill_value=0).reset_index()
        df.columns = ['ds', 'y']

        # Train Prophet
        model = Prophet(
            daily_seasonality=False,
            weekly_seasonality=True,
            yearly_seasonality=(len(df) >= 180),
            changepoint_prior_scale=0.05,
            interval_width=0.80,
            seasonality_mode='additive'
        )
        model.fit(df)

        # Predict
        future = model.make_future_dataframe(periods=periods, freq='D')
        forecast = model.predict(future)

        # Historical points (actual data only, no fill-zero padding noise)
        historical = []
        for r in rows:
            historical.append({
                'date': r['_id'],
                'quantity': float(r['total_qty'])
            })

        # Future predictions only
        future_fc = forecast[forecast['ds'] > df['ds'].max()][
            ['ds', 'yhat', 'yhat_lower', 'yhat_upper']
        ]

        predictions = []
        total_predicted = 0.0
        for _, row in future_fc.iterrows():
            qty = max(0.0, float(row['yhat']))
            lower = max(0.0, float(row['yhat_lower']))
            upper = max(0.0, float(row['yhat_upper']))
            total_predicted += qty
            predictions.append({
                'date': row['ds'].strftime('%Y-%m-%d'),
                'predicted': round(qty, 2),
                'lower': round(lower, 2),
                'upper': round(upper, 2)
            })

        avg_hist = float(df[df['y'] > 0]['y'].mean()) if (df['y'] > 0).any() else 0
        avg_pred = total_predicted / len(predictions) if predictions else 0
        trend = 'increasing' if avg_pred > avg_hist else ('stable' if abs(avg_pred - avg_hist) < avg_hist * 0.05 else 'decreasing')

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
    port = int(os.environ.get('FORECAST_PORT', 5001))
    logger.info(f'Starting Prophet service on port {port}')
    logger.info(f'MongoDB: {MONGO_URI}')
    app.run(host='0.0.0.0', port=port, debug=False)
