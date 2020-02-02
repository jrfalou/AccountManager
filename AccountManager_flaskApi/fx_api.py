import datetime
import sys
from forex_python.converter import CurrencyRates
from flask import jsonify
from database_setup import FxRate
from utils import log_proxy, get_logger

class FxHelper:
    def __init__(self, session):
        self.currencyRates = CurrencyRates()
        self.fxRates_db = {}
        self.fxRates_memory = {}
        self.session = session
        dbRates = self.session.query(FxRate).all()
        self.fxRates_latest = {}
        self.logger = get_logger(__name__, __file__)
        for dbRate in dbRates:
            self.fxRates_db[dbRate.fx_pair + '_' + datetime.datetime.strftime(dbRate.rate_dt, '%Y-%m-%d')] = dbRate
            self.update_latest(dbRate)
        log_proxy('info', self.logger,
                '<init>',
                'fxRates_db', len(self.fxRates_db), 'entries')

    def update_latest(self, fxRate):
        if (fxRate.fx_pair not in self.fxRates_latest or self.fxRates_latest[fxRate.fx_pair].rate_dt < fxRate.rate_dt):
            self.fxRates_latest[fxRate.fx_pair] = fxRate 

    def memory_to_db(self):
        for fx_id in self.fxRates_memory:
            if fx_id in self.fxRates_db:
                log_proxy('error', self.logger,
                        '<memory_to_db>',
                        fx_id,
                        'already in DB, should not be the case!')
                continue
            self.update_latest(self.fxRates_memory[fx_id])
            self.fxRates_db[fx_id] = self.fxRates_memory[fx_id]
            self.session.add(self.fxRates_memory[fx_id])
        self.fxRates_memory.clear()
        self.session.commit()
    
    def get_rate(self, fx_pair, fx_dt):
        if fx_pair[:3] == fx_pair[4:]:
            return 1

        fx_id = fx_pair + '_' + datetime.datetime.strftime(fx_dt, '%Y-%m-%d')
        if fx_id in self.fxRates_db:
            return self.fxRates_db[fx_id].rate_val
        else:
            if fx_id not in self.fxRates_memory:
                try:
                    fx_val = self.currencyRates.get_rate(fx_pair[:3], fx_pair[4:], fx_dt)
                    fx_rate = FxRate(fx_pair=fx_pair,rate_dt=fx_dt.date(),rate_val=fx_val)
                    log_proxy('info', self.logger,
                            '<get_rate>',
                            'new fx_val', fx_rate)
                    self.fxRates_memory[fx_id] = fx_rate
                except:
                    e = sys.exc_info()[0]
                    log_proxy('error', self.logger,
                            '<get_rate>', 
                            fx_pair, fx_dt, e)
                    return 1
            return self.fxRates_memory[fx_id].rate_val
        
    def get_rate_latest(self, fx_pair):
        if fx_pair[:3] == fx_pair[4:]:
            return 1
        if fx_pair in self.fxRates_latest:
            return self.fxRates_latest[fx_pair].rate_val
        else:
            log_proxy('error', self.logger,
                    '<get_rate_latest>',
                    fx_pair, 'no latest value')

    def get_fx_rates_json(self):
        tmp_dict = self.fxRates_db
        tmp_dict.update(self.fxRates_memory)
        return jsonify(rates=[
            {
                'fx_pair': fxRate[1].fx_pair,
                'fx_dt': fxRate[1].rate_dt,
                'fx_val': fxRate[1].rate_val,
            } for fxRate in tmp_dict.items()
        ])
