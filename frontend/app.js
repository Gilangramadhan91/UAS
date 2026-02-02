const express = require("express");
const axios = require("axios");

const app = express();
app.use(express.json());

// HALAMAN UTAMA
app.get("/", async (req, res) => {
    const sekarang = await axios.get("http://backend:5000/sekarang");
    let nomor = sekarang.data.nomor || "-";

    let html = `
    <html>
    <head>
        <title>Sistem Antrian</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                background: linear-gradient(135deg, #4facfe, #00f2fe);
                padding: 40px;
            }
            .container {
                max-width: 800px;
                margin: auto;
                background: white;
                padding: 30px;
                border-radius: 10px;
                box-shadow: 0 8px 20px rgba(0,0,0,0.2);
                text-align: center;
            }
            .current {
                font-size: 100px;
                font-weight: bold;
                color: #007bff;
                margin: 20px 0;
            }
            .label {
                font-size: 20px;
                color: #555;
            }
            .buttons {
                display: flex;
                justify-content: center;
                gap: 20px;
                margin-top: 30px;
                flex-wrap: wrap;
            }
            button {
                padding: 15px 25px;
                font-size: 16px;
                border: none;
                border-radius: 8px;
                cursor: pointer;
                color: white;
            }
            .ambil { background: #28a745; }
            .panggil { background: #dc3545; }
            .reset { background: #6c757d; }
            .ambil:hover { background: #218838; }
            .panggil:hover { background: #c82333; }
            .reset:hover { background: #5a6268; }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>Sistem Antrian Pelayanan</h1>
            <div class="label">Nomor Antrian Saat Ini</div>
            <div class="current">${nomor}</div>

            <div class="buttons">
                <form method="POST" action="/ambil">
                    <button class="ambil">Ambil Nomor</button>
                </form>

                <form method="POST" action="/panggil">
                    <button class="panggil">Panggil Antrian</button>
                </form>

                <form method="POST" action="/reset"
                      onsubmit="return confirm('Yakin ingin reset semua antrian?')">
                    <button class="reset">Reset Antrian</button>
                </form>
            </div>
        </div>
    </body>
    </html>
    `;

    res.send(html);
});

// AMBIL ANTRIAN
app.post("/ambil", async (req, res) => {
    const result = await axios.post("http://backend:5000/ambil");
    res.send(`
        <h2>Nomor Antrian Anda</h2>
        <h1>${result.data.nomor}</h1>
        <a href="/">Kembali</a>
    `);
});

// PANGGIL ANTRIAN
app.post("/panggil", async (req, res) => {
    await axios.post("http://backend:5000/panggil");
    res.redirect("/");
});

// RESET ANTRIAN
app.post("/reset", async (req, res) => {
    await axios.post("http://backend:5000/reset");
    res.redirect("/");
});

app.listen(3000, () => {
    console.log("Frontend sistem antrian aktif di port 3000");
});
