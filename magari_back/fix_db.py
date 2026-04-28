import sqlite3

conn = sqlite3.connect('magari.db')
cursor = conn.cursor()

try:
    cursor.execute('ALTER TABLE "order" ADD COLUMN user_id INTEGER REFERENCES user(id)')
    conn.commit()
    print("Column added.")
except Exception as e:
    print(e)
