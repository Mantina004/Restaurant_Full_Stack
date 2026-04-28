import os
import json
from flask import Flask, jsonify, request, send_from_directory
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash

# Initialize Flask app
BASE_DIR = os.path.abspath(os.path.dirname(__file__))
FRONTEND_DIR = os.path.abspath(os.path.join(BASE_DIR, '..', 'magari_front'))

app = Flask(__name__, static_folder=FRONTEND_DIR, static_url_path='/magari_front')
CORS(app)  # Enable CORS for all routes

app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{os.path.join(BASE_DIR, "magari.db")}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# -----------------------------------------------------------------------------
# DATABASE MODELS
# -----------------------------------------------------------------------------

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    phone = db.Column(db.String(20), unique=True, nullable=False)
    address = db.Column(db.Text, nullable=True)
    password_hash = db.Column(db.String(128), nullable=False)
    orders = db.relationship('Order', backref='user', lazy=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'phone': self.phone,
            'address': self.address
        }

class MenuItem(db.Model):
    id = db.Column(db.String(20), primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    category = db.Column(db.String(50), nullable=False)
    price = db.Column(db.Float, nullable=False)
    stock_display = db.Column(db.String(50), default="In Stock")
    stock_class = db.Column(db.String(50), default="instock")
    description = db.Column(db.Text, nullable=True)
    image_url = db.Column(db.String(255), nullable=True)

    def to_dict(self):
        return {
            'item_id': self.id,
            'name': self.name,
            'category': self.category,
            'price': self.price,
            'stockDisplay': self.stock_display,
            'stockClass': self.stock_class,
            'description': self.description,
            'productImg': self.image_url
        }

class Order(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True)
    order_number = db.Column(db.String(20), unique=True, nullable=False)
    order_type = db.Column(db.String(20), nullable=False) # 'delivery' or 'dinein'
    total = db.Column(db.Float, nullable=False)
    status = db.Column(db.String(30), default="In Kitchen") # In Kitchen, Cooking, Out for Delivery, Delivered, Served, Cancelled
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationship to order items
    items = db.relationship('OrderItem', backref='order', lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'customer_name': getattr(self.user, 'name', 'Guest'),
            'order_number': self.order_number,
            'order_type': self.order_type,
            'total': self.total,
            'status': self.status,
            'created_at': self.created_at.isoformat() + 'Z',
            'items': [item.to_dict() for item in self.items]
        }

class OrderItem(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey('order.id'), nullable=False)
    item_name = db.Column(db.String(100), nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    price = db.Column(db.Float, nullable=False)
    
    def to_dict(self):
        return {
            'item_name': self.item_name,
            'quantity': self.quantity,
            'price': self.price
        }

# -----------------------------------------------------------------------------
# DATABASE INITIALIZATION
# -----------------------------------------------------------------------------

def seed_database():
    """Seed the database with default menu items if it's empty."""
    if MenuItem.query.count() == 0:
        seed_file = os.path.join(BASE_DIR, 'seed_data.json')
        if os.path.exists(seed_file):
            with open(seed_file, 'r', encoding='utf-8') as f:
                dishes = json.load(f)
            
            for dish in dishes:
                # We store the raw URL, but the frontend currently uses productImg directly. 
                new_item = MenuItem(
                    id=dish['item_id'],
                    name=dish['name'],
                    category=dish['category'],
                    price=dish['price'],
                    stock_display=dish['stock'],
                    stock_class=dish['stock_class'],
                    description=dish['description'],
                    image_url=dish['image_url'] 
                )
                db.session.add(new_item)
            db.session.commit()
            print(f"Seeded database with {len(dishes)} dishes.")

with app.app_context():
    # Only creating tables, won't drop existing ones so we don't lose the menu!
    db.create_all()
    seed_database()

# -----------------------------------------------------------------------------
# RESTFUL APIs - Authentication & Users
# -----------------------------------------------------------------------------

@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.json
    name = data.get('name')
    phone = data.get('phone')
    password = data.get('password')
    address = data.get('address', '')
    
    if User.query.filter_by(phone=phone).first():
        return jsonify({"error": "Phone number already exists"}), 400
        
    user = User(
        name=name, 
        phone=phone, 
        address=address, 
        password_hash=generate_password_hash(password)
    )
    db.session.add(user)
    db.session.commit()
    
    return jsonify({
        "message": "User registered successfully", 
        "user": user.to_dict()
    }), 201

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.json
    phone = data.get('phone')
    password = data.get('password')
    
    user = User.query.filter_by(phone=phone).first()
    if user and check_password_hash(user.password_hash, password):
        return jsonify({
            "message": "Logged in successfully",
            "user": user.to_dict()
        })
    return jsonify({"error": "Invalid phone number or password"}), 401

@app.route('/api/user/<int:user_id>/profile', methods=['PUT'])
def update_profile(user_id):
    user = User.query.get_or_404(user_id)
    data = request.json
    
    if 'name' in data: user.name = data['name']
    if 'phone' in data: user.phone = data['phone']
    if 'address' in data: user.address = data['address']
    
    db.session.commit()
    return jsonify({"message": "Profile updated", "user": user.to_dict()})

@app.route('/api/user/<int:user_id>/orders', methods=['GET'])
def get_user_orders(user_id):
    try:
        orders = Order.query.filter_by(user_id=user_id).order_by(Order.created_at.desc()).all()
        return jsonify([order.to_dict() for order in orders])
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


# -----------------------------------------------------------------------------
# RESTFUL APIs - Menu & Orders
# -----------------------------------------------------------------------------

@app.route('/api/menu', methods=['GET'])
def get_menu():
    items = MenuItem.query.all()
    return jsonify([item.to_dict() for item in items])

@app.route('/api/menu', methods=['POST'])
def add_menu_item():
    data = request.json
    new_item = MenuItem(
        id=data['itemId'],
        name=data['name'],
        category=data['category'],
        price=float(data['price']),
        stock_display=data['stockDisplay'],
        stock_class=data['stockClass'],
        description=data.get('description', ''),
        image_url=data.get('productImg', '')
    )
    db.session.add(new_item)
    db.session.commit()
    return jsonify({"message": "Item added", "item": new_item.to_dict()}), 201

@app.route('/api/menu/<item_id>', methods=['PUT', 'DELETE'])
def manage_menu_item(item_id):
    item = MenuItem.query.get_or_404(item_id)
    
    if request.method == 'DELETE':
        db.session.delete(item)
        db.session.commit()
        return jsonify({"message": "Item deleted"}), 200
        
    if request.method == 'PUT':
        data = request.json
        item.name = data.get('name', item.name)
        item.category = data.get('category', item.category)
        item.price = float(data.get('price', item.price))
        item.stock_display = data.get('stockDisplay', item.stock_display)
        item.stock_class = data.get('stockClass', item.stock_class)
        item.description = data.get('description', item.description)
        item.image_url = data.get('productImg', item.image_url)
        
        db.session.commit()
        return jsonify({"message": "Item updated", "item": item.to_dict()}), 200

@app.route('/api/orders', methods=['GET'])
def get_orders():
    # Admin route to get all orders
    orders = Order.query.order_by(Order.created_at.desc()).all()
    return jsonify([order.to_dict() for order in orders])

@app.route('/api/orders', methods=['POST'])
def create_order():
    data = request.json
    
    import random
    order_number = f"#{random.randint(10000, 99999)}"
    try:
        new_order = Order(
            order_number=order_number,
            user_id=data.get('user_id'), 
            order_type=data.get('order_type', 'delivery'),
            total=float(data.get('total', 0)),
            status='In Kitchen',
            created_at=datetime.utcnow() # Force timestamp for safety
        )
        db.session.add(new_order)
        db.session.flush() # Get the new_order id
        
        for item in data.get('items', []):
            order_item = OrderItem(
                order_id=new_order.id,
                item_name=item.get('name'),
                quantity=int(item.get('quantity', 1)),
                price=float(item.get('price', 0))
            )
            db.session.add(order_item)
            
        db.session.commit()
        return jsonify({"message": "Order placed successfully", "order": new_order.to_dict()}), 201
    except Exception as e:
        db.session.rollback()
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

@app.route('/api/orders/<int:order_id>/status', methods=['PUT'])
def update_order_status(order_id):
    order = Order.query.get_or_404(order_id)
    data = request.json
    if 'status' in data:
        order.status = data['status']
        db.session.commit()
        return jsonify({"message": "Status updated", "order": order.to_dict()})
    return jsonify({"error": "No status provided"}), 400

# -----------------------------------------------------------------------------
# STATIC FILE SERVING FOR DEVELOPMENT
# -----------------------------------------------------------------------------
@app.route('/')
def home():
    return send_from_directory(FRONTEND_DIR, 'index.html')

@app.route('/images/<path:filename>')
def serve_images(filename):
    image_dir = os.path.abspath(os.path.join(BASE_DIR, '..', 'images'))
    return send_from_directory(image_dir, filename)

@app.route('/<path:filename>')
def serve_frontend(filename):
    return send_from_directory(FRONTEND_DIR, filename)

if __name__ == '__main__':
    print(f"Serving frontend from {FRONTEND_DIR}")
    app.run(debug=True, port=8000)
