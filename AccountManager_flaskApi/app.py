#import from local file
import flask_api as flaskApi

if __name__ == '__main__':
    flask_api = flaskApi.FlaskApi(debug_mode=True)    
    flask_api.setup_routes()
    flask_api.run()