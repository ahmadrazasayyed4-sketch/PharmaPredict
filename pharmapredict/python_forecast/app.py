from flask import Flask, request, jsonify
from flask_cors import CORS
from prophet import Prophet
import pandas as pd
from datetime import datetime, timedelta
import os

app = Flask(__name__)
CORS(app)

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'message': 'Prophet Forecast Service running'})

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.json
        sales_data = data.get('sales', [])
        periods = data.get('periods', 30)  # Default 30 days forecast
        
        if len(sales_data) < 10:
            return jsonify({
                'error': 'Insufficient data',
                'message': 'Need at least 10 historical data points for prediction'
            }), 400
        
        # Convert to DataFrame with Prophet's required format
        df = pd.DataFrame(sales_data)
        df = df.rename(columns={'date': 'ds', 'total': 'y'})
        df['ds'] = pd.to_datetime(df['ds'])
        
        # Aggregate by date (sum multiple sales on same day)
        df = df.groupby('ds').agg({'y': 'sum'}).reset_index()
        
        # Train Prophet model
        model = Prophet(
            daily_seasonality=True,
            weekly_seasonality=True,
            yearly_seasonality=False if len(df) < 365 else True,
            changepoint_prior_scale=0.05,
            interval_width=0.95
        )
        model.fit(df)
        
        # Create future dataframe
        future = model.make_future_dataframe(periods=periods)
        forecast = model.predict(future)
        
        # Extract historical and predicted data
        historical = df.to_dict('records')
        predictions = forecast[['ds', 'yhat', 'yhat_lower', 'yhat_upper']].tail(periods).to_dict('records')
        
        # Format response
        response = {
            'historical': [
                {'date': row['ds'].strftime('%Y-%m-%d'), 'actual': float(row['y'])}
                for row in historical
            ],
            'predictions': [
                {
                    'date': row['ds'].strftime('%Y-%m-%d'),
                    'predicted': max(0, float(row['yhat'])),  # Don't predict negative sales
                    'lower': max(0, float(row['yhat_lower'])),
                    'upper': max(0, float(row['yhat_upper']))
                }
                for row in predictions
            ],
            'summary': {
                'total_historical_days': len(historical),
                'forecast_days': periods,
                'avg_historical_sales': float(df['y'].mean()),
                'avg_predicted_sales': float(forecast['yhat'].tail(periods).mean()),
                'trend': 'increasing' if forecast['yhat'].tail(periods).mean() > df['y'].mean() else 'decreasing'
            }
        }
        
        return jsonify(response)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    app.run(host='0.0.0.0', port=port, debug=True)
