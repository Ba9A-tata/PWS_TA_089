/**
 * Fungsi Helper Loading & Toast
 */
const showLoading = (title = 'Mohon tunggu...') => {
    Swal.fire({ title, allowOutsideClick: false, didOpen: () => Swal.showLoading() });
};

/**
 * Handle Submit (Pintu utama Tambah/Edit)
 */
async function handleSubmit() {
    const idJadwal = document.getElementById('idJadwal')?.value; 

    const data = {
        transport_type: document.getElementById('tipeTransportasi').value,
        origin: document.getElementById('asal').value,
        destination: document.getElementById('tujuan').value,
        departure_time: document.getElementById('waktu').value,
        departure_date: document.getElementById('tanggal').value, 
        price: parseInt(document.getElementById('harga').value),
        capacity: parseInt(document.getElementById('kapasitas').value),
        available_seats: parseInt(document.getElementById('kursi').value)
    };

    if (!data.transport_type || !data.origin || !data.destination || !data.departure_date || isNaN(data.price)) {
        return Swal.fire('Data Tidak Lengkap', 'Mohon isi semua kolom.', 'warning');
    }

    if (idJadwal) {
        await updateData(idJadwal, data);
    } else {
        await createData(data);
    }
}

async function createData(data) {
    showLoading('Sedang menyimpan...');
    try {
        const res = await fetch('/api/admin/data', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await res.json();

        if (res.ok) {
            await Swal.fire('Berhasil!', result.message, 'success'); // Muncul "BERHASIL MENAMBAHKAN DATA"
            resetForm();
            searchData(); 
        } else {
            Swal.fire('Gagal', result.message, 'error');
        }
    } catch (e) { Swal.fire('Error', 'Koneksi error', 'error'); }
}

async function updateData(id, data) {
    showLoading('Memperbarui...');
    try {
        const res = await fetch(`/api/admin/data/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await res.json();

        if (res.ok) {
            await Swal.fire('Terupdate!', result.message, 'success'); // Muncul "BERHASIL UPDATE DATA"
            resetForm();
            searchData(); 
        } else {
            Swal.fire('Gagal', result.message, 'error');
        }
    } catch (e) { Swal.fire('Error', 'Koneksi error', 'error'); }
}

async function deleteData(id) {
    // DIALOG KONFIRMASI (Request Lu)
    const tanya = await Swal.fire({
        title: 'Apakah anda yakin?',
        text: "Data akan dihapus permanen!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Ya, Hapus!',
        cancelButtonText: 'Batal'
    });

    if (tanya.isConfirmed) {
        showLoading('Menghapus...');
        try {
            const res = await fetch(`/api/admin/data/${id}`, { method: 'DELETE' });
            const result = await res.json();

            if (res.ok) {
                await Swal.fire('Terhapus!', result.message, 'success'); // Muncul "BERHASIL MENGHAPUS DATA"
                searchData(); 
            } else {
                Swal.fire('Gagal', result.message, 'error');
            }
        } catch (e) { Swal.fire('Error', 'Koneksi error', 'error'); }
    }
}

async function searchData() {
    const type = document.getElementById('filterTransportType').value;
    const date = document.getElementById('filterDate').value;
    const searchCity = document.getElementById('searchCity')?.value || "";
    const query = new URLSearchParams({ type, date, search: searchCity }).toString();

    try {
        const res = await fetch(`/api/admin/data?${query}`);
        const result = await res.json();
        if (res.ok) {
            // Pastikan lu punya fungsi renderTable(result.data) buat gambar ulang tabelnya
            if (typeof renderTable === 'function') renderTable(result.data);
            console.log("Data Refresh Berhasil");
        }
    } catch (e) { console.error("Filter Error"); }
}

function resetForm() {
    document.getElementById('idJadwal').value = "";
    document.getElementById('tipeTransportasi').value = "";
    document.getElementById('asal').value = "";
    document.getElementById('tujuan').value = "";
    document.getElementById('waktu').value = "";
    document.getElementById('tanggal').value = "";
    document.getElementById('harga').value = "";
    document.getElementById('kapasitas').value = "";
    document.getElementById('kursi').value = "";
    const btn = document.querySelector('button[onclick="handleSubmit()"]');
    if(btn) btn.innerText = "Tambah Jadwal";
}