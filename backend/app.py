from flask import Flask, jsonify
from pymongo import MongoClient
from datetime import datetime

app = Flask(__name__)


client = MongoClient("mongodb://mongo:27017/")
db = client["antrian_db"]
antrian_col = db["antrian"]


@app.route("/")
def home():
    return {"status": "Backend sistem antrian aktif"}


@app.route("/ambil", methods=["POST"])
def ambil_antrian():
    nomor_terakhir = antrian_col.count_documents({})
    nomor_baru = nomor_terakhir + 1

    antrian_col.insert_one({
        "nomor": nomor_baru,
        "status": "menunggu",
        "waktu": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    })

    return {"nomor": nomor_baru}


@app.route("/sekarang")
def antrian_sekarang():
    data = antrian_col.find_one(
        {"status": "menunggu"},
        {"_id": 0},
        sort=[("nomor", 1)]
    )
    return jsonify(data if data else {})


@app.route("/panggil", methods=["POST"])
def panggil_antrian():
    antrian = antrian_col.find_one(
        {"status": "menunggu"},
        sort=[("nomor", 1)]
    )

    if antrian:
        antrian_col.update_one(
            {"_id": antrian["_id"]},
            {"$set": {"status": "dipanggil"}}
        )
        return {"nomor": antrian["nomor"]}
    else:
        return {"status": "Tidak ada antrian"}


@app.route("/daftar")
def daftar_antrian():
    data = list(antrian_col.find({}, {"_id": 0}))
    return jsonify(data)


@app.route("/reset", methods=["POST"])
def reset_antrian():
    antrian_col.delete_many({})
    return {"status": "Antrian berhasil direset"}

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
