import datetime
import logging
import os
import platform

def validate_date_format(date_text, date_format):
    try:
        datetime.datetime.strptime(date_text, date_format)
        return True
    except ValueError:
        #raise ValueError("Incorrect data format, should be YYYY-MM-DD")
        return False

def log_proxy(level, logger, *args):
    log_str = ' '.join(str(a) for a in args)
    if level == 'info':
        logger.info(log_str)
    elif level == 'debug':
        logger.debug(log_str)
    elif level == 'error':
        logger.error(log_str)
    elif level == 'exception':
        logger.exception(log_str)

def get_logger(module_name, module_path):
    logger = logging.getLogger(module_name)
    logger.propagate = False
    
    if len(logger.handlers) == 0:
        formatter = logging.Formatter('%(asctime)s - [%(levelname)s] - %(name)s - %(message)s',
                                    datefmt='%d-%b-%y %H:%M:%S')
        
        d_handler = logging.FileHandler(os.path.dirname(module_path) + '/app_debug.log')
        d_handler.setLevel(logging.DEBUG)
        d_handler.setFormatter(formatter)
        logger.addHandler(d_handler)
        
        i_handler = logging.FileHandler(os.path.dirname(module_path) + '/app_info.log')
        i_handler.setLevel(logging.INFO)
        i_handler.setFormatter(formatter)
        logger.addHandler(i_handler)
    
    return logger

def get_path(origin_path):
    if platform.system() == 'Linux':
        return origin_path.replace('\\', '/')
    elif platform.system() == 'Windows':
        return origin_path.replace('/', '\\')
    else:
        return origin_path