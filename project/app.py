from flask import Flask,request,jsonify,render_template
from flask_mysqldb import MySQL
from flask_cors import CORS

app=Flask(__name__)

CORS(app)

app.config['MYSQL_HOST']='localhost'
app.config['MYSQL_USER']='root'
app.config['MYSQL_PASSWORD']='root'
app.config['MYSQL_DB']='todo_db'

mysql=MySQL(app)


@app.route("/")
def home():
    return render_template("index.html")



@app.route("/add",methods=["POST"])
def add_task():

    data=request.json

    task=data["taskName"]
    desc=data["description"]
    due=data["dueDate"]
    status=data["status"]

    cur=mysql.connection.cursor()

    cur.execute("""
    INSERT INTO tasks(task_name,description,due_date,status)
    VALUES(%s,%s,%s,%s)
    """,(task,desc,due,status))

    mysql.connection.commit()

    cur.close()

    return jsonify({"message":"Task Added"})


# View Tasks
@app.route("/tasks",methods=["GET"])
def get_tasks():

    cur=mysql.connection.cursor()

    cur.execute("SELECT * FROM tasks")

    rows=cur.fetchall()

    tasks=[]

    for row in rows:

        tasks.append({

            "id":row[0],
            "taskName":row[1],
            "description":row[2],
            "dueDate":str(row[3]),
            "status":row[4]

        })

    cur.close()

    return jsonify(tasks)


# Update Task
@app.route("/update/<int:id>",methods=["PUT"])
def update_task(id):

    data=request.json

    cur=mysql.connection.cursor()

    cur.execute("""

    UPDATE tasks

    SET task_name=%s,
        description=%s,
        due_date=%s,
        status=%s

    WHERE id=%s

    """,(data["taskName"],
         data["description"],
         data["dueDate"],
         data["status"],
         id))

    mysql.connection.commit()

    cur.close()

    return jsonify({"message":"Updated Successfully"})


# Delete Task
@app.route("/delete/<int:id>",methods=["DELETE"])
def delete_task(id):

    cur=mysql.connection.cursor()

    cur.execute("DELETE FROM tasks WHERE id=%s",(id,))

    mysql.connection.commit()

    cur.close()

    return jsonify({"message":"Deleted Successfully"})


if __name__=="__main__":
    app.run(debug=True)