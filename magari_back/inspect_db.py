import sqlite3
import pprint

conn = sqlite3.connect('magari.db')
conn.row_factory = sqlite3.Row
cursor = conn.cursor()

def print_table_info(table):
    cursor.execute(f"PRAGMA table_info('{table}')")
    print(f"--- {table} schema ---")
    for row in cursor.fetchall():
        print(dict(row))

print_table_info('user')
print_table_info('order')
print_table_info('order_item')
