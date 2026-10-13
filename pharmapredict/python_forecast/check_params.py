import warnings; warnings.filterwarnings('ignore')
import pandas as pd
import numpy as np
from statsmodels.tsa.holtwinters import ExponentialSmoothing
from pymongo import MongoClient
from bson import ObjectId

client = MongoClient('mongodb://localhost:27017/pharmapredict')
db = client['pharmapredict']

medicines = [
    ('Amoxicillin 500mg',  '6a85b8374b541f9890412423'),
    ('Paracetamol 500mg',  '6a85b8374b541f9890412424'),
    ('Pantoprazole 40mg',  '6a85b8374b541f989041242c'),
]

for med_name, med_id in medicines:
    oid = ObjectId(med_id)
    pipeline = [
        {'$unwind': '$medicines'},
        {'$match': {'medicines.medicine': oid}},
        {'$project': {
            'date': {'$dateToString': {'format': '%Y-%m-%d', 'date': '$date'}},
            'quantity': '$medicines.quantity'
        }},
        {'$group': {'_id': '$date', 'total_qty': {'$sum': '$quantity'}}},
        {'$sort': {'_id': 1}}
    ]
    rows = list(db.sales.aggregate(pipeline))
    df = pd.DataFrame([{'ds': r['_id'], 'y': float(r['total_qty'])} for r in rows])
    df['ds'] = pd.to_datetime(df['ds'])
    full_range = pd.date_range(start=df['ds'].min(), end=df['ds'].max(), freq='D')
    df = df.set_index('ds').reindex(full_range, fill_value=0).reset_index()
    df.columns = ['ds', 'y']
    series = df['y'].values.astype(float)

    model = ExponentialSmoothing(
        series, trend='add', seasonal='add',
        seasonal_periods=7, damped_trend=True
    )
    fit = model.fit(optimized=True, remove_bias=True)

    print(f'\n{"="*50}')
    print(f'  {med_name}')
    print(f'{"="*50}')
    print(f'  Alpha α (level smoothing)    : {fit.params["smoothing_level"]:.4f}')
    print(f'  Beta  β (trend smoothing)    : {fit.params["smoothing_trend"]:.4f}')
    print(f'  Gamma γ (seasonal smoothing) : {fit.params["smoothing_seasonal"]:.4f}')
    print(f'  Phi   φ (damping factor)     : {fit.params["damping_trend"]:.4f}')
    print(f'  Initial level                : {fit.params["initial_level"]:.4f}')
    print(f'  Initial trend                : {fit.params["initial_trend"]:.4f}')
    print(f'  Total parameters             : {len(fit.params)}')
    print(f'  Training data points         : {len(series)}')
    print(f'  AIC  (lower = better fit)    : {fit.aic:.2f}')
    print(f'  BIC  (lower = better fit)    : {fit.bic:.2f}')
    print(f'  SSE  (sum of squared errors) : {fit.sse:.2f}')
    rmse = np.sqrt(np.mean((series - fit.fittedvalues)**2))
    print(f'  RMSE (avg prediction error)  : {rmse:.2f} units/day')
