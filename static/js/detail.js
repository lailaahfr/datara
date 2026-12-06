async function muatPrediksi() {
  memuat("d-candle", true);
  let d;
  try { d = await ambil("/api/prediksi", {item: window.ITEM, prov: $("d-prov").value, kab: $("d-kab").value}); } catch (e) { memuat("d-candle", false); $("d-catatan").textContent = e.message; return; }
  memuat("d-candle", false);
  $("d-sub").textContent = `${d.wilayah}. Setiap batang adalah satu bulan harga.`;
  if (d.candle) gambar("d-candle", d.candle); else Plotly.purge("d-candle");
  const r = d.ringkasan, c = d.candle_ringkas;
  $("d-chip").innerHTML = (r ? `<div class="chip"><b>Rp ${angka(r.harga)}/kg</b>harga rata-rata ${esc(r.bulan)}</div>` : "") +
    (c ? `<div class="chip"><b>${esc(c.tujuan)}</b>prediksi ${esc(c.bulan)} (${esc(c.perubahan)})</div><div class="chip"><b>${esc(c.model)}</b>model terpilih</div>` : "");
  $("d-catatan").textContent = d.candle_catatan || d.candle_info || "";
  tampilEvaluasi(d.candle_evaluasi);
}

function tampilEvaluasi(e) {
  const kotak = $("d-evaluasi");
  if (!e) { kotak.innerHTML = ""; return; }
  const baris = e.horizon.map(h => `<tr><td>Bulan ke-${h.bulan}</td><td class="kanan">${esc(h.mape)}</td><td class="kanan">${esc(h.akurasi)}</td><td class="kanan">${esc(h.rmse)}</td><td class="kanan">${esc(h.mae)}</td></tr>`).join("");
  const banding = e.pembanding.map(p => `<tr${p.terpilih ? ' style="font-weight:700"' : ""}><td>${esc(p.model)}${p.terpilih ? " (terpilih)" : ""}</td><td class="kanan">${esc(p.mape)}</td><td class="kanan">${esc(p.rmse)}</td></tr>`).join("");
  kotak.innerHTML = `
    <p class="catatan"><b>Evaluasi error dan akurasi prediksi.</b> Diukur lewat uji mundur ${e.uji_bulan} bulan terakhir: model dilatih dengan data sebelum bulan uji, lalu tebakannya dibandingkan dengan harga aktual.
    Model ${esc(e.model)}: MAPE <b>${esc(e.mape)}</b> (akurasi ${esc(e.akurasi)}), RMSE <b>${esc(e.rmse)}</b>, MAE <b>${esc(e.mae)}</b>.
    MAPE adalah rata-rata kesalahan dalam persen (makin kecil makin baik); akurasi = 100% − MAPE; RMSE dan MAE adalah rata-rata selisih dalam rupiah, RMSE lebih menghukum kesalahan besar.</p>
    <table class="tabel"><thead><tr><th>Horizon</th><th class="kanan">MAPE</th><th class="kanan">Akurasi</th><th class="kanan">RMSE (Rp/kg)</th><th class="kanan">MAE (Rp/kg)</th></tr></thead><tbody>${baris}</tbody></table>
    <p class="catatan">Perbandingan semua model kandidat:</p>
    <table class="tabel"><thead><tr><th>Model</th><th class="kanan">MAPE</th><th class="kanan">RMSE (Rp/kg)</th></tr></thead><tbody>${banding}</tbody></table>`;
}

async function muatInflasi() {
  memuat("d-inflasi", true);
  let d;
  try { d = await ambil("/api/inflasi", {item: window.ITEM, prov: $("d-prov").value, kab: $("d-kab").value}); } catch (e) { memuat("d-inflasi", false); return; }
  memuat("d-inflasi", false);
  if (d.kosong) {
    Plotly.purge("d-inflasi");
    $("d-inflasi").textContent = d.kosong;
    return;
  }
  if ($("d-inflasi").textContent) { Plotly.purge("d-inflasi"); $("d-inflasi").textContent = ""; }
  gambar("d-inflasi", d.grafik);
  gambar("d-ranking", d.ranking);
  $("d-bulan-rank").textContent = "Bulan " + d.bulan_ranking + ", rata-rata semua pasar per provinsi";
}

function muatSemua() { muatPrediksi(); muatInflasi(); }
$("d-kab").addEventListener("change", muatSemua);
$("d-prov").addEventListener("change", async () => { await isiKab("d-prov", "d-kab"); muatSemua(); });
muatSemua();