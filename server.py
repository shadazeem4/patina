import http.server
import socketserver
import json
import random
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os
import sqlite3
import string

PORT = 8000
DIRECTORY = "."

# Initialize SQLite database
def init_db():
    conn = sqlite3.connect('patina.db')
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS users (email TEXT PRIMARY KEY, password TEXT, auth_code TEXT)''')
    try:
        c.execute('''ALTER TABLE users ADD COLUMN auth_code TEXT''')
    except sqlite3.OperationalError:
        pass
    conn.commit()
    conn.close()

init_db()

# In-memory store for OTPs
otp_store = {}

# ==========================================
# GMAIL CONFIGURATION
# To actually send emails to users, fill these in with your Gmail credentials.
# Note: You need an "App Password" if 2FA is enabled on your Google account.
# ==========================================
GMAIL_USER = "finance.bennett.edu.in@gmail.com" 
GMAIL_APP_PASSWORD = "wrms uvii cdni ktaf"

def send_actual_email(to_email, subject, body_html):
    """Sends email via Gmail SMTP."""
    try:
        # If credentials aren't set up, just print to console to simulate
        if GMAIL_USER == "DEFAULT_USER_EMAIL":
            print("======================================================")
            print(f"⚠️  GMAIL NOT CONFIGURED IN server.py")
            print(f"📧 Simulated Email Sent to: {to_email}")
            print(f"� Subject: {subject}")
            print(f"📄 Body: (Hidden for brevity, check code)")
            print("======================================================")
            return True
            
        msg = MIMEMultipart()
        msg['From'] = GMAIL_USER
        msg['To'] = to_email
        msg['Subject'] = subject

        msg.attach(MIMEText(body_html, 'html'))

        server = smtplib.SMTP('smtp.gmail.com', 587)
        server.starttls()
        server.login(GMAIL_USER, GMAIL_APP_PASSWORD)
        server.send_message(msg)
        server.quit()
        print(f"✅ Successfully sent email to {to_email}")
        return True
    except Exception as e:
        print(f"❌ Failed to send email: {e}")
        return False

def generate_random_password(length=10):
    chars = string.ascii_letters + string.digits + "!@#$"
    return ''.join(random.choice(chars) for _ in range(length))

class CustomHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

    def do_POST(self):
        if self.path == '/api/start-register':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            try:
                data = json.loads(post_data.decode('utf-8'))
                email = data.get('email')
                
                if not email:
                    self.send_response(400)
                    self.send_header('Content-type', 'application/json')
                    self.end_headers()
                    self.wfile.write(json.dumps({'error': 'Email is required', 'success': False}).encode())
                    return
                
                # Check if already exists
                conn = sqlite3.connect('patina.db')
                c = conn.cursor()
                c.execute("SELECT email FROM users WHERE email=?", (email,))
                if c.fetchone():
                    conn.close()
                    self.send_response(400)
                    self.send_header('Content-type', 'application/json')
                    self.end_headers()
                    self.wfile.write(json.dumps({'error': 'Email already registered. Please log in.', 'success': False}).encode())
                    return
                conn.close()

                # Generate 4 digit OTP
                otp = str(random.randint(1000, 9999))
                otp_store[email] = otp
                
                # Send OTP email
                subject = 'Patina Registration Code'
                body = f"""
                <div style="background-color: #1a1a24; color: #f8fafc; padding: 30px; border-radius: 10px;">
                    <h2 style="color: #cba365;">Registration OTP</h2>
                    <p>Your one-time password to complete registration:</p>
                    <div style="background-color: #000; padding: 15px; text-align: center; border-radius: 5px; margin: 20px 0;">
                        <span style="font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #cba365;">{otp}</span>
                    </div>
                </div>
                """
                email_sent = send_actual_email(email, subject, body)
                
                if email_sent:
                    self.send_response(200)
                    self.send_header('Content-type', 'application/json')
                    self.end_headers()
                    self.wfile.write(json.dumps({'success': True, 'message': 'OTP sent successfully'}).encode())
                else:
                    self.send_response(500)
                    self.send_header('Content-type', 'application/json')
                    self.end_headers()
                    self.wfile.write(json.dumps({'error': 'Failed to send OTP email.', 'success': False}).encode())
            
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({'error': str(e), 'success': False}).encode())
                
        elif self.path == '/api/verify-register':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            
            try:
                data = json.loads(post_data.decode('utf-8'))
                email = data.get('email')
                password = data.get('password')
                provided_otp = data.get('otp')
                
                if not email or not provided_otp or not password:
                    self.send_response(400)
                    self.send_header('Content-type', 'application/json')
                    self.end_headers()
                    self.wfile.write(json.dumps({'error': 'Email, OTP, and Password are required', 'success': False}).encode())
                    return
                
                stored_otp = otp_store.get(email)
                
                if stored_otp and stored_otp == provided_otp:
                    otp_store.pop(email, None) # Clear OTP safely
                    
                    # Store in DB
                    conn = sqlite3.connect('patina.db')
                    c = conn.cursor()
                    c.execute("INSERT INTO users (email, password) VALUES (?, ?)", (email, password))
                    conn.commit()
                    conn.close()

                    # Send Welcome Email
                    subject = 'Welcome to Patina'
                    body = f"""
                    <div style="background-color: #1a1a24; color: #f8fafc; padding: 30px; border-radius: 10px;">
                        <h2 style="color: #cba365;">Registration Successful</h2>
                        <p>Welcome to Patina. Your account has been successfully created.</p>
                        <p>You can now use your email and the password you provided to log in.</p>
                    </div>
                    """
                    send_actual_email(email, subject, body)

                    self.send_response(200)
                    self.send_header('Content-type', 'application/json')
                    self.end_headers()
                    self.wfile.write(json.dumps({
                        'success': True, 
                        'message': 'Registration complete.'
                    }).encode())
                else:
                    self.send_response(401)
                    self.send_header('Content-type', 'application/json')
                    self.end_headers()
                    self.wfile.write(json.dumps({'error': 'Invalid OTP', 'success': False}).encode())
                    
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({'error': str(e), 'success': False}).encode())

        elif self.path == '/api/login':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            
            try:
                data = json.loads(post_data.decode('utf-8'))
                email = data.get('email')
                password = data.get('password')
                
                if not email or not password:
                    self.send_response(400)
                    self.send_header('Content-type', 'application/json')
                    self.end_headers()
                    self.wfile.write(json.dumps({'error': 'Email and password required', 'success': False}).encode())
                    return
                
                # Check DB
                conn = sqlite3.connect('patina.db')
                c = conn.cursor()
                c.execute("SELECT password FROM users WHERE email=?", (email,))
                row = c.fetchone()
                conn.close()

                if row and row[0] == password:
                    self.send_response(200)
                    self.send_header('Content-type', 'application/json')
                    self.end_headers()
                    self.wfile.write(json.dumps({'success': True, 'message': 'Logged in successfully!'}).encode())
                else:
                    self.send_response(401)
                    self.send_header('Content-type', 'application/json')
                    self.end_headers()
                    self.wfile.write(json.dumps({'error': 'Invalid email or password', 'success': False}).encode())
                    
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({'error': str(e), 'success': False}).encode())

        elif self.path == '/api/purchase':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            
            try:
                data = json.loads(post_data.decode('utf-8'))
                email = data.get('email', 'Customer')
                cart = data.get('cart', [])
                total = data.get('total', '0.00')
                
                # Generate Invoice Table
                items_html = ""
                for item in cart:
                    items_html += f"<tr><td style='padding: 8px; border-bottom: 1px solid #333;'>{item['title']}</td><td style='padding: 8px; border-bottom: 1px solid #333; text-align: right;'>${item['price']}</td></tr>"

                subject = 'Your Patina Invoice - Bennet ID Verified'
                body = f"""
                <div style="background-color: #060608; color: #f8fafc; padding: 40px; border-radius: 12px; font-family: sans-serif; max-width: 600px; margin: auto; border: 1px solid #cba365;">
                    <div style="text-align: center; margin-bottom: 30px;">
                        <h1 style="color: #cba365; font-family: serif; letter-spacing: 2px;">PATINA</h1>
                        <p style="font-size: 14px; color: #94a3b8;">The Provenance-Based Resale Network</p>
                    </div>
                    
                    <h2 style="border-bottom: 1px solid #cba365; padding-bottom: 10px; font-size: 18px;">Invoice Summary</h2>
                    <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
                        <thead>
                            <tr style="color: #cba365; font-size: 12px; text-transform: uppercase;">
                                <th style="text-align: left; padding: 8px;">Item</th>
                                <th style="text-align: right; padding: 8px;">Price</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items_html}
                        </tbody>
                        <tfoot>
                            <tr>
                                <td style="padding: 20px 8px 8px; font-weight: bold; text-align: right;">Total Paid:</td>
                                <td style="padding: 20px 8px 8px; font-weight: bold; text-align: right; color: #cba365; font-size: 20px;">${total}</td>
                            </tr>
                        </tfoot>
                    </table>
                    
                    <div style="background: rgba(203, 163, 101, 0.1); padding: 15px; border-radius: 6px; border: 1px dashed #cba365; margin-top: 20px;">
                        <p style="margin: 0; font-size: 12px; color: #cba365; text-align: center;">Authorized by <strong>Sahil Chauhan (Bennet ID: finance.bennett.edu.in)</strong></p>
                    </div>
                    
                    <p style="font-size: 12px; color: #94a3b8; text-align: center; margin-top: 30px;">Your blockchain-backed records will be updated within 24 hours.</p>
                </div>
                """
                
                # Send email to the logged in user or the one provided
                send_actual_email(email, subject, body)
                
                # Also log it for confirmation
                print(f"💰 Purchase completed. Invoice sent from {GMAIL_USER} (Bennet ID) to {email}")

                self.send_response(200)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({'success': True, 'message': 'Invoice sent successfully.'}).encode())
                
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({'error': str(e), 'success': False}).encode())

        else:
            self.send_response(404)
            self.end_headers()

if __name__ == '__main__':
    os.chdir(DIRECTORY)
    with socketserver.TCPServer(("", PORT), CustomHandler) as httpd:
        print(f"Patina Backend API & Static Server running at http://localhost:{PORT}")
        print("Waiting for API requests...")
        httpd.serve_forever()
