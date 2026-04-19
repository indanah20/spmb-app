import React, { useState, useEffect } from "react";
import {
  Users,
  FileText,
  CheckCircle,
  XCircle,
  Search,
  Download,
  Edit,
  Trash2,
  LogOut,
  ArrowRight,
  ArrowLeft,
  Save,
  AlertTriangle,
  Printer,
  FileSpreadsheet,
  MapPin,
  CreditCard,
  LayoutDashboard,
  School,
  CheckSquare,
  Clock,
  Calendar,
  User,
  Briefcase,
  MessageCircle,
  Wallet,
  FileWarning,
  Layers,
  HelpCircle,
  Terminal,
  Palette,
  Settings,
  Cpu,
  Trash,
} from "lucide-react";

// TENTUKAN URL API KAMU DI SINI
const API_BASE_URL = "https://indanah.free.nf/spmb-api";

export default function SPMBApp() {
  const [view, setView] = useState("login");
  const [applicants, setApplicants] = useState([]);
  const [formData, setFormData] = useState({
    ijazah: "Tidak memiliki",
    kartu_keluarga: "Tidak memiliki",
    akta_lahir: "Tidak memiliki",
    ktp_bapak: "Tidak memiliki",
    ktp_ibu: "Tidak memiliki",
    kip: "Tidak memiliki",
    kpc: "Tidak memiliki",
    pkh: "Tidak memiliki",
    sktm: "Tidak memiliki",
    pas_foto: "Belum",
  });

  // States for Modals
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [idToDelete, setIdToDelete] = useState(null);

  const [editingApplicantId, setEditingApplicantId] = useState(null);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminCreds, setAdminCreds] = useState({ username: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("ALL");

  const [provinces, setProvinces] = useState([]);
  const [regencies, setRegencies] = useState([]);
  const [districts, setDistricts] = useState([]);

  // FETCH DATA WILAYAH
  useEffect(() => {
    if (view === "user-form" || view === "admin-edit") {
      fetch("https://www.emsifa.com/api-wilayah-indonesia/api/provinces.json")
        .then((response) => response.json())
        .then((data) => setProvinces(data))
        .catch((error) => console.error("Error fetching provinces:", error));
    }
  }, [view]);

  // --- READ: MENGAMBIL DATA DARI DATABASE ---
  const fetchApplicants = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/read.php`);
      const result = await response.json();
      if (result.status === "success") {
        setApplicants(result.data);
      } else {
        console.error("Gagal mengambil data:", result.message);
      }
    } catch (error) {
      console.error("Error koneksi API Read:", error);
    }
  };

  // Ambil data setiap kali masuk ke halaman Admin
  useEffect(() => {
    if (view === "admin") {
      fetchApplicants();
    }
  }, [view]);

  const handleLogin = (selectedRole) => {
    setView(selectedRole === "admin" ? "admin" : "user-form");
    setFormData({
      ijazah: "Tidak memiliki",
      kartu_keluarga: "Tidak memiliki",
      akta_lahir: "Tidak memiliki",
      ktp_bapak: "Tidak memiliki",
      ktp_ibu: "Tidak memiliki",
      kip: "Tidak memiliki",
      kpc: "Tidak memiliki",
      pkh: "Tidak memiliki",
      sktm: "Tidak memiliki",
      pas_foto: "Belum",
    });
    setErrorMsg("");
    setFilterCategory("ALL");
  };

  const handleAdminSubmit = (e) => {
    e.preventDefault();
    if (adminCreds.username === "admin" && adminCreds.password === "password") {
      handleLogin("admin");
      setShowAdminLogin(false);
      setAdminCreds({ username: "", password: "" });
    } else {
      setLoginError("Username atau password salah!");
    }
  };

  const handleLogout = () => {
    setView("login");
    setShowAdminLogin(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleProvinsiChange = (e) => {
    const selectedId = e.target.value;
    const selectedName = e.target.options[e.target.selectedIndex].text;
    setFormData((prev) => ({
      ...prev,
      provinsiId: selectedId,
      provinsi: selectedName,
      kabupaten_kota: "",
      kecamatan: "",
    }));
    setRegencies([]);
    setDistricts([]);
    if (selectedId) {
      fetch(
        `https://www.emsifa.com/api-wilayah-indonesia/api/regencies/${selectedId}.json`,
      )
        .then((r) => r.json())
        .then((data) => setRegencies(data));
    }
  };

  const handleKabupatenChange = (e) => {
    const selectedId = e.target.value;
    const selectedName = e.target.options[e.target.selectedIndex].text;
    setFormData((prev) => ({
      ...prev,
      kabupatenId: selectedId,
      kabupaten_kota: selectedName,
      kecamatan: "",
    }));
    setDistricts([]);
    if (selectedId) {
      fetch(
        `https://www.emsifa.com/api-wilayah-indonesia/api/districts/${selectedId}.json`,
      )
        .then((r) => r.json())
        .then((data) => setDistricts(data));
    }
  };

  const handleKecamatanChange = (e) => {
    const selectedName = e.target.options[e.target.selectedIndex].text;
    setFormData((prev) => ({ ...prev, kecamatan: selectedName }));
  };

  const checkIsLengkap = (data) => {
    return (
      data.pas_foto === "Sudah" &&
      data.ijazah === "Sudah" &&
      data.kartu_keluarga === "Sudah" &&
      data.akta_lahir === "Sudah" &&
      data.ktp_bapak === "Sudah" &&
      data.ktp_ibu === "Sudah"
    );
  };

  const validateUserForm = () => {
    if (
      !formData.nama_lengkap ||
      !formData.nik ||
      !formData.nisn ||
      formData.id_jurusan === undefined
    ) {
      setErrorMsg("Harap lengkapi field wajib (Nama, NIK, NISN, Jurusan).");
      setShowErrorModal(true);
      return false;
    }
    setErrorMsg("");
    setShowErrorModal(false);
    setView("user-review");
  };

  // --- CREATE: MENDAFTAR SISWA BARU KE DATABASE ---
  const submitPendaftaran = async () => {
    const isLengkap = checkIsLengkap(formData);

    const payloadData = {
      ...formData,
      status_berkas: isLengkap ? "Lengkap" : "Belum Lengkap",
      status_biaya_pendaftaran: formData.status_biaya_pendaftaran || "Belum",
    };

    try {
      const response = await fetch(`${API_BASE_URL}/register.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payloadData),
      });

      const result = await response.json();

      if (result.status === "success") {
        setView("success");
      } else {
        alert("Gagal menyimpan: " + result.message);
      }
    } catch (error) {
      console.error("Error submitting data:", error);
      alert("Terjadi kesalahan koneksi ke server database.");
    }
  };

  const handleEditClick = (app) => {
    // 1. Bersihkan data dari database (hilangkan spasi berlebih di awal/akhir kata)
    // agar dropdown React bisa membaca teks "Sudah" dengan sempurna
    const cleanData = {};
    for (const key in app) {
      cleanData[key] =
        typeof app[key] === "string" ? app[key].trim() : app[key];
    }

    // 2. Set form data dengan default value yang aman, lalu ditimpa oleh cleanData dari DB
    setFormData({
      ijazah: "Tidak memiliki",
      kartu_keluarga: "Tidak memiliki",
      akta_lahir: "Tidak memiliki",
      ktp_bapak: "Tidak memiliki",
      ktp_ibu: "Tidak memiliki",
      kip: "Tidak memiliki",
      kpc: "Tidak memiliki",
      pkh: "Tidak memiliki",
      sktm: "Tidak memiliki",
      pas_foto: "Belum",
      status_biaya_pendaftaran: "Belum",
      ...cleanData,
    });

    setEditingApplicantId(app.id);
    setView("admin-edit");

    // 3. Tarik data API Wilayah jika pendaftar sudah memilih provinsi/kabupaten
    if (app.provinsiId) {
      fetch(
        `https://www.emsifa.com/api-wilayah-indonesia/api/regencies/${app.provinsiId}.json`,
      )
        .then((r) => r.json())
        .then((data) => setRegencies(data));
    }
    if (app.kabupatenId) {
      fetch(
        `https://www.emsifa.com/api-wilayah-indonesia/api/districts/${app.kabupatenId}.json`,
      )
        .then((r) => r.json())
        .then((data) => setDistricts(data));
    }
  };

  // --- UPDATE: MENYIMPAN PERUBAHAN EDIT KE DATABASE ---
  const saveEdit = async () => {
    const isLengkap = checkIsLengkap(formData);
    const payloadData = {
      ...formData,
      id: editingApplicantId,
      status_berkas: isLengkap ? "Lengkap" : "Belum Lengkap",
      status_biaya_pendaftaran: formData.status_biaya_pendaftaran || "Belum",
    };

    try {
      const response = await fetch(`${API_BASE_URL}/update.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadData),
      });

      const result = await response.json();

      if (result.status === "success") {
        // PERBAIKAN: Refresh data dari database setelah simpan agar tersinkronisasi 100%
        await fetchApplicants();
        setEditingApplicantId(null);
        setView("admin");
      } else {
        alert("Gagal memperbarui data: " + result.message);
      }
    } catch (error) {
      console.error("Error updating data:", error);
      alert("Terjadi kesalahan koneksi saat mengupdate.");
    }
  };

  const openDeleteModal = (id) => {
    setIdToDelete(id);
    setShowDeleteModal(true);
  };

  // --- DELETE: MENGHAPUS DATA DARI DATABASE ---
  const confirmDelete = async () => {
    if (idToDelete) {
      try {
        const response = await fetch(`${API_BASE_URL}/delete.php`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: idToDelete }),
        });

        const result = await response.json();

        if (result.status === "success") {
          await fetchApplicants(); // Refresh dari DB
          setShowDeleteModal(false);
          setIdToDelete(null);
        } else {
          alert("Gagal menghapus data: " + result.message);
        }
      } catch (error) {
        console.error("Error deleting data:", error);
        alert("Terjadi kesalahan koneksi saat menghapus.");
      }
    }
  };

  const printLaporan = () => window.print();

  const exportExcel = () => {
    const doExport = () => {
      const headers = [
        "No",
        "Tanggal Daftar",
        "Status Berkas",
        "Status Biaya",
        "Nama Lengkap",
        "Jenis Kelamin",
        "Tempat Lahir",
        "Tanggal Lahir",
        "NIK",
        "NISN",
        "Agama",
        "Jenis Tinggal",
        "Asal Sekolah",
        "Tahun Lulus",
        "Alamat Lengkap",
        "Provinsi",
        "Kabupaten/Kota",
        "Kecamatan",
        "Kode Pos",
        "No. HP",
        "Email",
        "Tinggi Badan",
        "Berat Badan",
        "Anak Ke",
        "Jml Saudara",
        "Nama Ayah",
        "NIK Ayah",
        "Thn Lahir Ayah",
        "Pendidikan Ayah",
        "Pekerjaan Ayah",
        "Penghasilan Ayah",
        "No HP Ayah",
        "Nama Ibu",
        "NIK Ibu",
        "Thn Lahir Ibu",
        "Pendidikan Ibu",
        "Pekerjaan Ibu",
        "Penghasilan Ibu",
        "No HP Ibu",
        "Jurusan",
        "Alasan",
        "Cita-cita",
        "Sumber Info",
        "Ukuran Baju",
        "Ukuran Pelana",
        "Pas Foto",
        "Ijazah",
        "KK",
        "Akta",
        "KTP Bapak",
        "KTP Ibu",
        "KIP",
        "KPC",
        "PKH",
        "SKTM",
      ];
      const rows = applicants.map((a, i) => [
        i + 1,
        a.tgl_daftar || "-",
        a.status_berkas || "Belum Lengkap",
        a.status_biaya_pendaftaran || "Belum",
        a.nama_lengkap || "-",
        a.jenis_kelamin || "-",
        a.tempat_lahir || "-",
        a.tanggal_lahir || "-",
        a.nik || "-",
        a.nisn || "-",
        a.agama || "-",
        a.jenis_tinggal || "-",
        a.asal_sekolah || "-",
        a.lulus_tahun || "-",
        a.alamat || "-",
        a.provinsi || "-",
        a.kabupaten_kota || "-",
        a.kecamatan || "-",
        a.kode_pos || "-",
        a.no_hp || "-",
        a.email || "-",
        a.tinggi_badan || "-",
        a.berat_badan || "-",
        a.anak_ke || "-",
        a.jumlah_saudara_kandung || "-",
        a.nama_ayah || "-",
        a.nik_ayah || "-",
        a.tahun_lahir_ayah || "-",
        a.pendidikan_ayah || "-",
        a.pekerjaan_ayah || "-",
        a.penghasilan_ayah || "-",
        a.no_hp_ayah || "-",
        a.nama_ibu || "-",
        a.nik_ibu || "-",
        a.tahun_lahir_ibu || "-",
        a.pendidikan_ibu || "-",
        a.pekerjaan_ibu || "-",
        a.penghasilan_ibu || "-",
        a.no_hp_ibu || "-",
        // PERBAIKAN: Gunakan '==' agar bisa deteksi angka dan string dengan sama (Database vs JSON)
        a.id_jurusan == "0"
          ? "Belum Menentukan"
          : a.id_jurusan == "1"
            ? "RPL"
            : a.id_jurusan == "2"
              ? "DKV"
              : a.id_jurusan == "3"
                ? "OTO"
                : "TPM",
        a.alasan_memilih_jurusan || "-",
        a.proyeksi_kedepan || "-",
        a.sumber_informasi || "-",
        a.ukuran_baju || "-",
        a.ukuran_rok_celana || "-",
        a.pas_foto || "-",
        a.ijazah || "-",
        a.kartu_keluarga || "-",
        a.akta_lahir || "-",
        a.ktp_bapak || "-",
        a.ktp_ibu || "-",
        a.kip || "-",
        a.kpc || "-",
        a.pkh || "-",
        a.sktm || "-",
      ]);
      const worksheet = window.XLSX.utils.aoa_to_sheet([headers, ...rows]);
      const workbook = window.XLSX.utils.book_new();
      window.XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        "Data Pendaftar",
      );
      window.XLSX.writeFile(workbook, "Database_SPMB_FULL.xlsx");
    };
    if (!window.XLSX) {
      const script = document.createElement("script");
      script.src =
        "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
      script.onload = doExport;
      document.body.appendChild(script);
    } else doExport();
  };

  const handleWhatsApp = (app) => {
    if (!app.no_hp || app.no_hp.trim() === "" || app.no_hp === "-") return;

    let phone = app.no_hp.replace(/\D/g, "");
    if (phone.startsWith("0")) phone = "62" + phone.substring(1);

    let message = `Assalamu'alaikum wr. wb.\nHalo *${app.nama_lengkap}*, kami dari Panitia SPMB SMK Al-Basthomi. \n\n`;

    const missingDocs = [];
    const docLabels = {
      pas_foto: "Pas Foto 3 x 4",
      ijazah: "Ijazah / SKL",
      kartu_keluarga: "Kartu Keluarga (KK)",
      akta_lahir: "Akta Kelahiran",
      ktp_bapak: "KTP Bapak",
      ktp_ibu: "KTP Ibu",
    };

    Object.entries(docLabels).forEach(([key, label]) => {
      const statusValue = app[key] || "Belum";
      if (statusValue !== "Sudah") {
        missingDocs.push(`- ${label}: *${statusValue}*`);
      }
    });

    const isPaid = app.status_biaya_pendaftaran === "Lunas";

    if (missingDocs.length > 0 || !isPaid) {
      message += `Kami ingin mengingatkan bahwa ada kelengkapan administrasi Anda yang masih belum selesai:\n\n`;

      if (missingDocs.length > 0) {
        message += `📁 *STATUS BERKAS FISIK:*\n${missingDocs.join("\n")}\n\n`;
      }

      if (!isPaid) {
        message += `💰 *BIAYA PENDAFTARAN:*\n- Status: *Belum Lunas*\n- Nominal: *Rp 30.000*\n\n`;
      }

      message += `Mohon agar segera melengkapi kekurangan tersebut dengan datang ke sekolah atau memberikan konfirmasi balasan pesan ini ke panitia.\nTerima kasih.`;
    } else {
      message += `Selamat! Seluruh berkas administrasi dan biaya pendaftaran (Rp 30.000) Anda sudah *LENGKAP* dan *LUNAS*.\n\nSampai jumpa di sekolah!`;
    }

    window.open(
      `https://wa.me/${phone}?text=${encodeURIComponent(message)}`,
      "_blank",
    );
  };

  // --- RENDER FUNCTIONS ---
  const renderErrorModal = () => {
    if (!showErrorModal) return null;
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <div
          className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm animate-fade-in"
          onClick={() => setShowErrorModal(false)}
        ></div>
        <div className="relative bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl overflow-hidden animate-scale-up">
          <div className="bg-red-50 p-8 text-center">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
              <AlertTriangle size={32} />
            </div>
            <h3 className="text-xl font-black text-gray-900 mb-2">
              Ops! Data Belum Lengkap
            </h3>
            <p className="text-gray-500 text-sm leading-relaxed">{errorMsg}</p>
          </div>
          <div className="p-6">
            <button
              onClick={() => setShowErrorModal(false)}
              className="w-full bg-gray-900 text-white font-bold py-4 rounded-2xl hover:bg-black transition-all active:scale-95"
            >
              Saya Mengerti
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderDeleteConfirmModal = () => {
    if (!showDeleteModal) return null;
    const targetName =
      applicants.find((a) => a.id === idToDelete)?.nama_lengkap || "Siswa ini";
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <div
          className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm animate-fade-in"
          onClick={() => setShowDeleteModal(false)}
        ></div>
        <div className="relative bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl overflow-hidden animate-scale-up">
          <div className="bg-rose-50 p-10 text-center">
            <div className="w-20 h-20 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <Trash size={36} className="animate-pulse" />
            </div>
            <h3 className="text-2xl font-black text-gray-900 mb-2">
              Hapus Data?
            </h3>
            <p className="text-gray-500 text-sm leading-relaxed">
              Apakah Anda yakin ingin menghapus data{" "}
              <span className="font-black text-rose-600">"{targetName}"</span>?
              Tindakan ini tidak dapat dibatalkan.
            </p>
          </div>
          <div className="p-6 flex flex-col gap-3">
            <button
              onClick={confirmDelete}
              className="w-full bg-rose-600 text-white font-black py-4 rounded-2xl hover:bg-rose-700 transition-all active:scale-95 shadow-lg shadow-rose-600/20"
            >
              Ya, Hapus Permanen
            </button>
            <button
              onClick={() => setShowDeleteModal(false)}
              className="w-full bg-white text-gray-400 font-bold py-3 rounded-2xl hover:text-gray-600 transition-colors"
            >
              Batal
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderFormContent = () => (
    <div className="space-y-10">
      {/* Step 1: Identitas */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-gray-100">
        <h5 className="text-xl font-extrabold text-emerald-800 mb-6 flex items-center gap-2 border-b border-gray-100 pb-3">
          <User className="text-emerald-500" /> Identitas Calon Siswa
        </h5>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700">
                Nama Lengkap
              </label>
              <input
                type="text"
                name="nama_lengkap"
                value={formData.nama_lengkap || ""}
                onChange={handleInputChange}
                className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="Nama Lengkap"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700">
                Jenis Kelamin
              </label>
              <select
                name="jenis_kelamin"
                value={formData.jenis_kelamin || ""}
                onChange={handleInputChange}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                required
              >
                <option value="" disabled>
                  Pilih Jenis Kelamin
                </option>
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700">
                Tempat Lahir
              </label>
              <input
                type="text"
                name="tempat_lahir"
                value={formData.tempat_lahir || ""}
                onChange={handleInputChange}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="Tempat Lahir"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700">
                Tanggal Lahir
              </label>
              <input
                type="date"
                name="tanggal_lahir"
                value={formData.tanggal_lahir || ""}
                onChange={handleInputChange}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700">NIK</label>
              <input
                type="text"
                name="nik"
                value={formData.nik || ""}
                onChange={handleInputChange}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="NIK"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700">
                NISN
              </label>
              <input
                type="text"
                name="nisn"
                value={formData.nisn || ""}
                onChange={handleInputChange}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="NISN"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700">
                Agama
              </label>
              <select
                name="agama"
                value={formData.agama || ""}
                onChange={handleInputChange}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                required
              >
                <option value="" disabled>
                  Pilih Agama
                </option>
                <option value="Islam">Islam</option>
                <option value="Kristen">Kristen</option>
                <option value="Katolik">Katolik</option>
                <option value="Hindu">Hindu</option>
                <option value="Buddha">Buddha</option>
                <option value="Konghucu">Konghucu</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700">
                Jenis Tinggal
              </label>
              <select
                name="jenis_tinggal"
                value={formData.jenis_tinggal || ""}
                onChange={handleInputChange}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                required
              >
                <option value="" disabled>
                  Pilih Jenis Tinggal
                </option>
                <option value="Bersama Orang Tua">Bersama Orang Tua</option>
                <option value="Wali">Wali</option>
                <option value="Kos">Kos</option>
                <option value="Asrama">Asrama</option>
                <option value="Panti Asuhan">Pondok</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
          </div>
          <div className="md:col-span-4 md:border-l md:pl-8 flex flex-col gap-6">
            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700">
                Asal Sekolah
              </label>
              <input
                type="text"
                name="asal_sekolah"
                value={formData.asal_sekolah || ""}
                onChange={handleInputChange}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="Asal Sekolah"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700">
                Lulus Tahun
              </label>
              <select
                name="lulus_tahun"
                value={formData.lulus_tahun || ""}
                onChange={handleInputChange}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                required
              >
                <option value="" disabled>
                  Lulus Tahun
                </option>
                <option value="2024">2024</option>
                <option value="2025">2025</option>
                <option value="2026">2026</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8">
          <div className="md:col-span-4 space-y-1">
            <label className="text-sm font-semibold text-gray-700">
              Alamat Lengkap
            </label>
            <input
              type="text"
              name="alamat"
              value={formData.alamat || ""}
              onChange={handleInputChange}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Alamat Lengkap (Jalan/Dusun, RT/RW)"
              required
            />
          </div>
          <select
            name="provinsi"
            value={formData.provinsiId || ""}
            onChange={handleProvinsiChange}
            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="">Pilih Provinsi</option>
            {provinces.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <select
            name="kabupaten_kota"
            value={formData.kabupatenId || ""}
            onChange={handleKabupatenChange}
            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
            disabled={!formData.provinsiId}
          >
            <option value="">Pilih Kabupaten/Kota</option>
            {regencies.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <select
            name="kecamatan"
            value={formData.kecamatanId || ""}
            onChange={handleKecamatanChange}
            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
            disabled={!formData.kabupatenId}
          >
            <option value="">Pilih Kecamatan</option>
            {districts.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            name="kode_pos"
            value={formData.kode_pos || ""}
            onChange={handleInputChange}
            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
            placeholder="Kode Pos"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700">
              No. HP/WhatsApp
            </label>
            <input
              type="text"
              name="no_hp"
              value={formData.no_hp || ""}
              onChange={handleInputChange}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Contoh: 08123456789"
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email || ""}
              onChange={handleInputChange}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Email"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700">
              Tinggi Badan (cm)
            </label>
            <input
              type="number"
              name="tinggi_badan"
              value={formData.tinggi_badan || ""}
              onChange={handleInputChange}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Misal: 160"
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700">
              Berat Badan (kg)
            </label>
            <input
              type="number"
              name="berat_badan"
              value={formData.berat_badan || ""}
              onChange={handleInputChange}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Misal: 50"
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700">
              Anak Ke-
            </label>
            <input
              type="number"
              name="anak_ke"
              value={formData.anak_ke || ""}
              onChange={handleInputChange}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Misal: 1"
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700">
              Jml Saudara
            </label>
            <input
              type="number"
              name="jumlah_saudara_kandung"
              value={formData.jumlah_saudara_kandung || ""}
              onChange={handleInputChange}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Misal: 2"
              required
            />
          </div>
        </div>
      </div>

      {/* Step 2: Orang Tua */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-gray-100">
        <h5 className="text-xl font-extrabold text-emerald-800 mb-6 flex items-center gap-2 border-b border-gray-100 pb-3">
          <Users className="text-emerald-500" /> Identitas Orang Tua / Wali
        </h5>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-5">
            <h6 className="font-bold text-emerald-700 border-b pb-2">
              Data Ayah Kandung
            </h6>
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-sm text-gray-600">Nama Ayah</label>
                <input
                  type="text"
                  name="nama_ayah"
                  value={formData.nama_ayah || ""}
                  onChange={handleInputChange}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Nama Lengkap Ayah"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm text-gray-600">NIK Ayah</label>
                  <input
                    type="text"
                    name="nik_ayah"
                    value={formData.nik_ayah || ""}
                    onChange={handleInputChange}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="16 Digit NIK"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm text-gray-600">Tahun Lahir</label>
                  <input
                    type="number"
                    name="tahun_lahir_ayah"
                    value={formData.tahun_lahir_ayah || ""}
                    onChange={handleInputChange}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Contoh: 1980"
                    required
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-sm text-gray-600">
                  Pendidikan Terakhir
                </label>
                <select
                  name="pendidikan_ayah"
                  value={formData.pendidikan_ayah || ""}
                  onChange={handleInputChange}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                >
                  <option value="" disabled>
                    Pilih Pendidikan
                  </option>
                  <option value="SD">SD/Sederajat</option>
                  <option value="SMA">SMA/SMK/Sederajat</option>
                  <option value="S1">S1/D4</option>
                  <option value="lainnya">Lainnya</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-sm text-gray-600">Pekerjaan</label>
                <select
                  name="pekerjaan_ayah"
                  value={formData.pekerjaan_ayah || ""}
                  onChange={handleInputChange}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                >
                  <option value="" disabled>
                    Pilih Pekerjaan
                  </option>
                  <option value="Wiraswasta">Wiraswasta</option>
                  <option value="PNS">PNS</option>
                  <option value="Petani">Petani</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-sm text-gray-600">
                  Penghasilan Per Bulan
                </label>
                <select
                  name="penghasilan_ayah"
                  value={formData.penghasilan_ayah || ""}
                  onChange={handleInputChange}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                >
                  <option value="" disabled>
                    Pilih Penghasilan
                  </option>
                  <option value="0-1000000">0 - 1.000.000</option>
                  <option value="1000001-3000000">1.000.001 - 3.000.000</option>
                  <option value="3000001-5000000">3.000.001 - 5.000.000</option>
                  <option value="5000001-10000000">
                    5.000.001 - 10.000.000
                  </option>
                  <option value="10000001-50000000">
                    Lebih dari 10.000.000
                  </option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-sm text-gray-600">No. HP/WhatsApp</label>
                <input
                  type="text"
                  name="no_hp_ayah"
                  value={formData.no_hp_ayah || ""}
                  onChange={handleInputChange}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="No. HP Ayah"
                />
              </div>
            </div>
          </div>
          <div className="space-y-5 md:border-l md:pl-12">
            <h6 className="font-bold text-emerald-700 border-b pb-2">
              Data Ibu Kandung
            </h6>
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-sm text-gray-600">Nama Ibu</label>
                <input
                  type="text"
                  name="nama_ibu"
                  value={formData.nama_ibu || ""}
                  onChange={handleInputChange}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Nama Lengkap Ibu"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm text-gray-600">NIK Ibu</label>
                  <input
                    type="text"
                    name="nik_ibu"
                    value={formData.nik_ibu || ""}
                    onChange={handleInputChange}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="16 Digit NIK"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm text-gray-600">Tahun Lahir</label>
                  <input
                    type="number"
                    name="tahun_lahir_ibu"
                    value={formData.tahun_lahir_ibu || ""}
                    onChange={handleInputChange}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Contoh: 1982"
                    required
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-sm text-gray-600">
                  Pendidikan Terakhir
                </label>
                <select
                  name="pendidikan_ibu"
                  value={formData.pendidikan_ibu || ""}
                  onChange={handleInputChange}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                >
                  <option value="" disabled>
                    Pilih Pendidikan
                  </option>
                  <option value="SD">SD/Sederajat</option>
                  <option value="SMA">SMA/SMK/Sederajat</option>
                  <option value="S1">S1/D4</option>
                  <option value="lainnya">Lainnya</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-sm text-gray-600">Pekerjaan</label>
                <select
                  name="pekerjaan_ibu"
                  value={formData.pekerjaan_ibu || ""}
                  onChange={handleInputChange}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                >
                  <option value="" disabled>
                    Pilih Pekerjaan
                  </option>
                  <option value="Ibu Rumah Tangga">Ibu Rumah Tangga</option>
                  <option value="Wiraswasta">Wiraswasta</option>
                  <option value="PNS">PNS</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-sm text-gray-600">
                  Penghasilan Per Bulan
                </label>
                <select
                  name="penghasilan_ibu"
                  value={formData.penghasilan_ibu || ""}
                  onChange={handleInputChange}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                >
                  <option value="" disabled>
                    Pilih Penghasilan
                  </option>
                  <option value="0-1000000">0 - 1.000.000</option>
                  <option value="1000001-3000000">1.000.001 - 3.000.000</option>
                  <option value="3000001-5000000">3.000.001 - 5.000.000</option>
                  <option value="5000001-10000000">
                    5.000.001 - 10.000.000
                  </option>
                  <option value="10000001-50000000">
                    Lebih dari 10.000.000
                  </option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-sm text-gray-600">No. HP/WhatsApp</label>
                <input
                  type="text"
                  name="no_hp_ibu"
                  value={formData.no_hp_ibu || ""}
                  onChange={handleInputChange}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="No. HP Ibu"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Step 3: Jurusan & Seragam */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-gray-100">
        <h5 className="text-xl font-extrabold text-emerald-800 mb-6 flex items-center gap-2 border-b border-gray-100 pb-3">
          <School className="text-emerald-500" /> Pilihan Jurusan & Seragam
        </h5>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-5">
            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700">
                Pilih Jurusan <span className="text-red-500">*</span>
              </label>
              <select
                name="id_jurusan"
                value={formData.id_jurusan || ""}
                onChange={handleInputChange}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                required
              >
                <option value="" disabled>
                  Pilih Program Keahlian
                </option>
                <option value="1">Rekayasa Perangkat Lunak (RPL)</option>
                <option value="2">Desain Komunikasi Visual (DKV)</option>
                <option value="3">Teknik Otomotif Ototronik (OTO)</option>
                <option value="4">Teknik Permesinan (TPM)</option>
                <option value="0">Belum bisa menentukan</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700">
                Alasan Memilih Jurusan
              </label>
              <textarea
                name="alasan_memilih_jurusan"
                value={formData.alasan_memilih_jurusan || ""}
                onChange={handleInputChange}
                rows="3"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="Tuliskan alasan singkat..."
                required
              ></textarea>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700">
                Proyeksi Kedepan (Cita-cita)
              </label>
              <textarea
                name="proyeksi_kedepan"
                value={formData.proyeksi_kedepan || ""}
                onChange={handleInputChange}
                rows="2"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="Setelah lulus ingin menjadi..."
                required
              ></textarea>
            </div>
          </div>

          <div className="space-y-5 md:border-l md:pl-12">
            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700">
                Sumber Informasi Pendaftaran
              </label>
              <select
                name="sumber_informasi"
                value={formData.sumber_informasi || ""}
                onChange={handleInputChange}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                required
              >
                <option value="" disabled>
                  Pilih Sumber Info
                </option>
                <option value="Brosur">Brosur / Spanduk</option>
                <option value="Sosial Media">Sosial Media (IG/FB)</option>
                <option value="Keluarga">Keluarga / Teman</option>
                <option value="Guru">Guru SMP / MTs</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>

            <div className="pt-4 space-y-4">
              <h6 className="font-bold text-emerald-700">Data Seragam</h6>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-gray-500 font-bold uppercase tracking-tight">
                    Ukuran Baju
                  </label>
                  <select
                    name="ukuran_baju"
                    value={formData.ukuran_baju || ""}
                    onChange={handleInputChange}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  >
                    <option value="" disabled>
                      Pilih
                    </option>
                    <option value="S">S</option>
                    <option value="M">M</option>
                    <option value="L">L</option>
                    <option value="XL">XL</option>
                    <option value="XXL">XXL</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-gray-500 font-bold uppercase tracking-tight">
                    Celana / Rok
                  </label>
                  <select
                    name="ukuran_rok_celana"
                    value={formData.ukuran_rok_celana || ""}
                    onChange={handleInputChange}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  >
                    <option value="" disabled>
                      Pilih
                    </option>
                    <option value="26">26-28 (S)</option>
                    <option value="29">29-31 (M)</option>
                    <option value="32">32-34 (L)</option>
                    <option value="35">35-37 (XL)</option>
                    <option value="38">38+ (XXL)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-4 space-y-2">
              <h6 className="font-bold text-emerald-700">
                Biaya Pendaftaran : Rp. 30.000
              </h6>
              <select
                name="status_biaya_pendaftaran"
                value={formData.status_biaya_pendaftaran || ""}
                onChange={handleInputChange}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                required
              >
                <option value="" disabled>
                  Pilih Status Bayar
                </option>
                <option value="Lunas">Sudah Membayar</option>
                <option value="Belum">Belum Membayar</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Step 4: Berkas */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-gray-100">
        <h5 className="text-xl font-extrabold text-emerald-800 mb-2 flex items-center gap-2">
          <FileText className="text-emerald-500" /> Pengumpulan Berkas
        </h5>
        <p className="text-gray-500 mb-6 text-sm border-b border-gray-100 pb-3">
          Silakan pilih status kelengkapan berkas fisik yang akan diserahkan ke
          panitia.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-6">
            <h6 className="font-bold text-emerald-700">Dokumen Utama</h6>
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-700">
                  Pas Foto 3 x 4
                </label>
                <select
                  name="pas_foto"
                  value={formData.pas_foto || "Belum"}
                  onChange={handleInputChange}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Sudah">Sudah</option>
                  <option value="Belum">Belum</option>
                </select>
              </div>
              {[
                { label: "Ijazah / SKL", name: "ijazah" },
                { label: "Kartu Keluarga (KK)", name: "kartu_keluarga" },
                { label: "Akta Kelahiran", name: "akta_lahir" },
                { label: "KTP Bapak", name: "ktp_bapak" },
                { label: "KTP Ibu", name: "ktp_ibu" },
              ].map((item) => (
                <div key={item.name} className="space-y-1">
                  <label className="text-sm font-semibold text-gray-700">
                    {item.label}
                  </label>
                  <select
                    name={item.name}
                    value={formData[item.name] || "Tidak memiliki"}
                    onChange={handleInputChange}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Sudah">Sudah</option>
                    <option value="Belum">Belum</option>
                    <option value="Kurang 1">Kurang 1</option>
                    <option value="Kurang 2">Kurang 2</option>
                    <option value="Tidak memiliki">Tidak memiliki</option>
                  </select>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6 md:border-l md:pl-12">
            <h6 className="font-bold text-emerald-700">
              Dokumen Pendukung (Jika Ada)
            </h6>
            <div className="space-y-4">
              {[
                { label: "Kartu Indonesia Pintar (KIP)", name: "kip" },
                { label: "Kartu Pelajar Cetak (KPC)", name: "kpc" },
                { label: "Program Keluarga Harapan (PKH)", name: "pkh" },
                { label: "Surat Keterangan Tidak Mampu (SKTM)", name: "sktm" },
              ].map((item) => (
                <div key={item.name} className="space-y-1">
                  <label className="text-sm font-semibold text-gray-700">
                    {item.label}
                  </label>
                  <select
                    name={item.name}
                    value={formData[item.name] || "Tidak memiliki"}
                    onChange={handleInputChange}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Sudah">Sudah</option>
                    <option value="Belum">Belum</option>
                    <option value="Kurang 1">Kurang 1</option>
                    <option value="Kurang 2">Kurang 2</option>
                    <option value="Tidak memiliki">Tidak memiliki</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderLoginView = () => (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-800 via-emerald-700 to-green-900 p-4">
      <div className="bg-white/95 p-10 rounded-[2.5rem] shadow-2xl w-full max-w-md text-center border border-white/20">
        <div className="bg-emerald-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 overflow-hidden">
          <img
            src="logo smk.jfif"
            alt="Logo SMK"
            className="h-16 w-auto"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src =
                "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Logo_Tutup_Wuri_Handayani.png/120px-Logo_Tutup_Wuri_Handayani.png";
            }}
          />
        </div>
        <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-800 to-green-600 mb-2">
          SPMB 2026/2027
        </h1>
        <p className="text-gray-500 font-medium mb-10 text-sm">
          SMK Al-Basthomi Loceret Nganjuk
        </p>
        {!showAdminLogin ? (
          <div className="space-y-4">
            <button
              onClick={() => handleLogin("user")}
              className="w-full bg-gradient-to-r from-emerald-600 to-green-500 text-white font-bold py-4 px-6 rounded-2xl shadow-lg flex items-center justify-center gap-3 transition-all active:scale-95"
            >
              <Users size={22} /> Daftar Calon Siswa
            </button>
            <button
              onClick={() => setShowAdminLogin(true)}
              className="w-full bg-white text-emerald-800 border-2 border-emerald-100 font-bold py-4 px-6 rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-95"
            >
              <LayoutDashboard size={22} /> Masuk Administrator
            </button>
          </div>
        ) : (
          <form onSubmit={handleAdminSubmit} className="space-y-5 text-left">
            {loginError && (
              <div className="p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100 text-center font-bold">
                {loginError}
              </div>
            )}
            <input
              type="text"
              required
              value={adminCreds.username}
              onChange={(e) =>
                setAdminCreds({ ...adminCreds, username: e.target.value })
              }
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Username"
            />
            <input
              type="password"
              required
              value={adminCreds.password}
              onChange={(e) =>
                setAdminCreds({ ...adminCreds, password: e.target.value })
              }
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Password"
            />
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowAdminLogin(false)}
                className="w-full bg-white border border-gray-200 py-3 rounded-xl hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                type="submit"
                className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-700 active:scale-95 transition-all"
              >
                Masuk
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );

  const renderUserReviewView = () => {
    const FieldItem = ({ label, value }) => (
      <div>
        <span className="text-gray-400 block text-[10px] uppercase tracking-wider font-bold mb-0.5">
          {label}
        </span>
        <div className="text-sm text-gray-800 font-medium">{value || "-"}</div>
      </div>
    );

    return (
      <div className="min-h-screen bg-slate-50 py-10 px-4">
        <div className="max-w-4xl mx-auto bg-white rounded-[2rem] shadow-xl overflow-hidden">
          <div className="bg-amber-400 p-8 text-center">
            <h2 className="text-2xl font-black text-gray-900">
              Review Data Pendaftaran
            </h2>
            <p className="text-amber-900 mt-2 text-sm font-medium">
              Mohon periksa kembali seluruh data Anda sebelum dikirim secara
              permanen.
            </p>
          </div>
          <div className="p-8 space-y-10">
            {/* Section: Identitas Calon Siswa */}
            <div className="space-y-4">
              <div className="border-b pb-2 font-black text-emerald-800 text-lg flex items-center gap-2">
                <User size={20} /> DATA DIRI CALON SISWA
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-6 gap-x-4 bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
                <FieldItem label="Nama Lengkap" value={formData.nama_lengkap} />
                <FieldItem
                  label="Jenis Kelamin"
                  value={formData.jenis_kelamin}
                />
                <FieldItem
                  label="Tempat, Tanggal Lahir"
                  value={`${formData.tempat_lahir || "-"}, ${formData.tanggal_lahir || "-"}`}
                />
                <FieldItem label="NIK" value={formData.nik} />
                <FieldItem label="NISN" value={formData.nisn} />
                <FieldItem label="Agama" value={formData.agama} />
                <FieldItem label="Asal Sekolah" value={formData.asal_sekolah} />
                <FieldItem label="Tahun Lulus" value={formData.lulus_tahun} />
                <FieldItem
                  label="Jenis Tinggal"
                  value={formData.jenis_tinggal}
                />
                <div className="md:col-span-3">
                  <FieldItem
                    label="Alamat Lengkap"
                    value={`${formData.alamat || "-"}, Kec. ${formData.kecamatan || "-"}, ${formData.kabupaten_kota || "-"}, Prov. ${formData.provinsi || "-"} ${formData.kode_pos ? `(${formData.kode_pos})` : ""}`}
                  />
                </div>
                <FieldItem label="No. Handphone" value={formData.no_hp} />
                <FieldItem label="Email" value={formData.email} />
                <div className="hidden md:block"></div>
                <FieldItem
                  label="Tinggi Badan"
                  value={
                    formData.tinggi_badan ? `${formData.tinggi_badan} cm` : "-"
                  }
                />
                <FieldItem
                  label="Berat Badan"
                  value={
                    formData.berat_badan ? `${formData.berat_badan} kg` : "-"
                  }
                />
                <FieldItem
                  label="Keluarga"
                  value={`Anak ke-${formData.anak_ke || "-"} dari ${formData.jumlah_saudara_kandung || "-"} bersaudara`}
                />
              </div>
            </div>

            {/* Section: Identitas Orang Tua */}
            <div className="space-y-4">
              <div className="border-b pb-2 font-black text-emerald-800 text-lg flex items-center gap-2">
                <Users size={20} /> DATA ORANG TUA / WALI
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4 bg-blue-50/30 p-4 rounded-2xl border border-blue-50">
                  <h6 className="font-bold text-blue-800 text-sm">
                    IDENTITAS AYAH
                  </h6>
                  <div className="grid grid-cols-2 gap-y-4 gap-x-4">
                    <div className="col-span-2">
                      <FieldItem label="Nama Ayah" value={formData.nama_ayah} />
                    </div>
                    <FieldItem label="NIK Ayah" value={formData.nik_ayah} />
                    <FieldItem
                      label="Tahun Lahir"
                      value={formData.tahun_lahir_ayah}
                    />
                    <FieldItem
                      label="Pendidikan"
                      value={formData.pendidikan_ayah}
                    />
                    <FieldItem
                      label="Pekerjaan"
                      value={formData.pekerjaan_ayah}
                    />
                    <div className="col-span-2">
                      <FieldItem
                        label="Penghasilan"
                        value={formData.penghasilan_ayah}
                      />
                    </div>
                    <div className="col-span-2">
                      <FieldItem
                        label="No. HP Ayah"
                        value={formData.no_hp_ayah}
                      />
                    </div>
                  </div>
                </div>
                <div className="space-y-4 bg-rose-50/30 p-4 rounded-2xl border border-rose-50">
                  <h6 className="font-bold text-rose-800 text-sm">
                    IDENTITAS IBU
                  </h6>
                  <div className="grid grid-cols-2 gap-y-4 gap-x-4">
                    <div className="col-span-2">
                      <FieldItem label="Nama Ibu" value={formData.nama_ibu} />
                    </div>
                    <FieldItem label="NIK Ibu" value={formData.nik_ibu} />
                    <FieldItem
                      label="Tahun Lahir"
                      value={formData.tahun_lahir_ibu}
                    />
                    <FieldItem
                      label="Pendidikan"
                      value={formData.pendidikan_ibu}
                    />
                    <FieldItem
                      label="Pekerjaan"
                      value={formData.pekerjaan_ibu}
                    />
                    <div className="col-span-2">
                      <FieldItem
                        label="Penghasilan"
                        value={formData.penghasilan_ibu}
                      />
                    </div>
                    <div className="col-span-2">
                      <FieldItem
                        label="No. HP Ibu"
                        value={formData.no_hp_ibu}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Section: Jurusan & Seragam */}
            <div className="space-y-4">
              <div className="border-b pb-2 font-black text-emerald-800 text-lg flex items-center gap-2">
                <School size={20} /> PILIHAN JURUSAN & SERAGAM
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-4 bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
                <FieldItem
                  label="Jurusan Pilihan"
                  value={
                    // PERBAIKAN: Menggunakan == agar string dan integer terdeteksi sama
                    formData.id_jurusan == "0"
                      ? "Belum Menentukan"
                      : formData.id_jurusan == "1"
                        ? "Rekayasa Perangkat Lunak (RPL)"
                        : formData.id_jurusan == "2"
                          ? "Desain Komunikasi Visual (DKV)"
                          : formData.id_jurusan == "3"
                            ? "Teknik Otomotif Ototronik (OTO)"
                            : formData.id_jurusan == "4"
                              ? "Teknik Permesinan (TPM)"
                              : "-"
                  }
                />
                <FieldItem
                  label="Sumber Informasi"
                  value={formData.sumber_informasi}
                />
                <div className="sm:col-span-2">
                  <FieldItem
                    label="Alasan Memilih Jurusan"
                    value={formData.alasan_memilih_jurusan}
                  />
                </div>
                <div className="sm:col-span-2">
                  <FieldItem
                    label="Cita-cita (Proyeksi)"
                    value={formData.proyeksi_kedepan}
                  />
                </div>
                <FieldItem
                  label="Ukuran Baju Seragam"
                  value={formData.ukuran_baju}
                />
                <FieldItem
                  label="Ukuran Celana/Rok"
                  value={formData.ukuran_rok_celana}
                />
                <div className="sm:col-span-2 p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                  <FieldItem
                    label="Status Pembayaran (Rp 30.000)"
                    value={
                      <span
                        className={`font-black ${formData.status_biaya_pendaftaran === "Lunas" ? "text-emerald-600" : "text-rose-600"}`}
                      >
                        {formData.status_biaya_pendaftaran || "Belum"}
                      </span>
                    }
                  />
                </div>
              </div>
            </div>

            {/* Section: Berkas Pendukung */}
            <div className="space-y-4">
              <div className="border-b pb-2 font-black text-emerald-800 text-lg flex items-center gap-2">
                <FileText size={20} /> STATUS BERKAS FISIK
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-6 gap-x-4 bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
                <FieldItem label="Pas Foto 3x4" value={formData.pas_foto} />
                <FieldItem label="Ijazah / SKL" value={formData.ijazah} />
                <FieldItem
                  label="Kartu Keluarga"
                  value={formData.kartu_keluarga}
                />
                <FieldItem label="Akta Kelahiran" value={formData.akta_lahir} />
                <FieldItem label="KTP Bapak" value={formData.ktp_bapak} />
                <FieldItem label="KTP Ibu" value={formData.ktp_ibu} />
                <FieldItem label="KIP" value={formData.kip} />
                <FieldItem label="KPC" value={formData.kpc} />
                <FieldItem label="PKH" value={formData.pkh} />
                <FieldItem label="SKTM" value={formData.sktm} />
              </div>
            </div>

            {/* ACTION BUTTONS */}
            <div className="pt-6">
              <button
                onClick={submitPendaftaran}
                className="w-full bg-emerald-600 text-white font-black py-5 rounded-2xl shadow-xl shadow-emerald-600/20 flex items-center justify-center gap-2 mb-4 hover:bg-emerald-700 hover:-translate-y-1 active:scale-95 transition-all text-lg"
              >
                <Save size={24} /> Kirim Data Permanen
              </button>
              <button
                onClick={() => setView("user-form")}
                className="w-full text-gray-500 font-bold py-3 hover:text-gray-800 transition-colors border-2 border-transparent hover:border-gray-200 rounded-2xl"
              >
                Kembali untuk Edit Data
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderAdminDashboardView = () => {
    // PERBAIKAN: Gunakan String() untuk membungkus data app.id_jurusan agar angka (integer) dari database dianggap cocok dengan filter teks ("1", "2")
    const filteredApplicants = applicants.filter((app) => {
      const matchesSearch =
        !searchTerm ||
        app.nama_lengkap?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.nik?.includes(searchTerm);
      let matchesCategory = true;
      if (filterCategory === "LENGKAP")
        matchesCategory = app.status_berkas === "Lengkap";
      else if (filterCategory === "BELUM_LENGKAP")
        matchesCategory = app.status_berkas !== "Lengkap";
      else if (filterCategory === "BELUM_BAYAR")
        matchesCategory = app.status_biaya_pendaftaran !== "Lunas"; // PERBAIKAN Logika filter "Belum Bayar"
      else if (filterCategory === "JUR_1")
        matchesCategory = String(app.id_jurusan) === "1";
      else if (filterCategory === "JUR_2")
        matchesCategory = String(app.id_jurusan) === "2";
      else if (filterCategory === "JUR_3")
        matchesCategory = String(app.id_jurusan) === "3";
      else if (filterCategory === "JUR_4")
        matchesCategory = String(app.id_jurusan) === "4";
      else if (filterCategory === "JUR_NONE")
        matchesCategory = String(app.id_jurusan) === "0" || !app.id_jurusan;
      return matchesSearch && matchesCategory;
    });

    const stats = {
      total: applicants.length,
      lengkap: applicants.filter((a) => a.status_berkas === "Lengkap").length,
      belumLengkap: applicants.filter((a) => a.status_berkas !== "Lengkap")
        .length,
      // PERBAIKAN: Tampilkan sebagai "belum bayar" asalkan bukan "Lunas" (Misal jika status di db null/kosong)
      belumBayar: applicants.filter(
        (a) => a.status_biaya_pendaftaran !== "Lunas",
      ).length,
      rpl: applicants.filter((a) => String(a.id_jurusan) === "1").length,
      dkv: applicants.filter((a) => String(a.id_jurusan) === "2").length,
      oto: applicants.filter((a) => String(a.id_jurusan) === "3").length,
      tpm: applicants.filter((a) => String(a.id_jurusan) === "4").length,
      belumMemilih: applicants.filter(
        (a) => String(a.id_jurusan) === "0" || !a.id_jurusan,
      ).length,
    };

    const getFilterTitle = () => {
      switch (filterCategory) {
        case "ALL":
          return "Semua Data Pendaftar";
        case "LENGKAP":
          return "Data: Berkas Lengkap";
        case "BELUM_LENGKAP":
          return "Data: Berkas Belum Lengkap";
        case "BELUM_BAYAR":
          return "Data: Belum Membayar";
        case "JUR_1":
          return "Data: RPL";
        case "JUR_2":
          return "Data: DKV";
        case "JUR_3":
          return "Data: OTO";
        case "JUR_4":
          return "Data: TPM";
        case "JUR_NONE":
          return "Data: Belum Memilih";
        default:
          return "Data Pendaftar";
      }
    };

    const renderStatCard = ({
      label,
      count,
      icon: Icon,
      colorClass,
      filterVal,
      baseBg,
      borderColor,
    }) => (
      <div
        onClick={() => setFilterCategory(filterVal)}
        className={`${baseBg} ${filterCategory === filterVal ? "ring-4 ring-emerald-100 shadow-xl border-2" : "border-2"} ${borderColor} p-5 rounded-3xl transition-all cursor-pointer hover:shadow-lg transform hover:-translate-y-1 flex items-center justify-between group`}
      >
        <div>
          <p className="text-gray-900 text-sm font-black uppercase tracking-wider mb-1 group-hover:scale-105 transition-transform">
            {label}
          </p>
          <h4 className="text-3xl font-black text-gray-900">{count}</h4>
        </div>
        <div
          className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner ${colorClass}`}
        >
          <Icon
            size={28}
            className={filterCategory === filterVal ? "animate-pulse" : ""}
          />
        </div>
      </div>
    );

    return (
      <div className="min-h-screen bg-slate-50 font-sans">
        {renderDeleteConfirmModal()}
        <nav className="bg-white border-b sticky top-0 z-50 shadow-sm print:hidden px-6 py-4">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center gap-3">
              <img
                src="logo smk.jfif"
                alt="Logo"
                className="h-10 w-auto"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src =
                    "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Logo_Tutup_Wuri_Handayani.png/120px-Logo_Tutup_Wuri_Handayani.png";
                }}
              />
              <div className="hidden sm:block">
                <h1 className="font-black text-gray-900 leading-tight">
                  ADMIN SPMB
                </h1>
                <p className="text-[10px] text-emerald-600 font-black tracking-tighter">
                  SMK AL-BASTHOMI
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-rose-600 font-bold text-sm bg-rose-50 hover:bg-rose-100 rounded-xl transition-all border border-rose-100 active:scale-95 shadow-sm shadow-rose-600/5"
            >
              <LogOut size={16} />
              <span className="hidden xs:inline">Keluar</span>
            </button>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto p-4 sm:p-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 print:hidden">
            {renderStatCard({
              label: "Total Pendaftar",
              count: stats.total,
              icon: Users,
              colorClass: "bg-blue-200 text-blue-800",
              filterVal: "ALL",
              baseBg: "bg-blue-50",
              borderColor: "border-blue-100",
            })}
            {renderStatCard({
              label: "Berkas Lengkap",
              count: stats.lengkap,
              icon: CheckCircle,
              colorClass: "bg-emerald-200 text-emerald-800",
              filterVal: "LENGKAP",
              baseBg: "bg-emerald-50",
              borderColor: "border-emerald-100",
            })}
            {renderStatCard({
              label: "Belum Lengkap",
              count: stats.belumLengkap,
              icon: FileWarning,
              colorClass: "bg-orange-200 text-orange-800",
              filterVal: "BELUM_LENGKAP",
              baseBg: "bg-orange-50",
              borderColor: "border-orange-100",
            })}
            {renderStatCard({
              label: "Belum Membayar",
              count: stats.belumBayar,
              icon: Wallet,
              colorClass: "bg-rose-200 text-rose-800",
              filterVal: "BELUM_BAYAR",
              baseBg: "bg-rose-50",
              borderColor: "border-rose-100",
            })}
          </div>

          <div className="mb-4 mt-8 print:hidden">
            <h3 className="text-lg font-black text-gray-700 flex items-center gap-2">
              <School size={20} className="text-emerald-600" /> Statistik
              Berdasarkan Jurusan
            </h3>
            <div className="h-1 w-20 bg-emerald-500 rounded-full mt-1"></div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8 print:hidden">
            {renderStatCard({
              label: "RPL",
              count: stats.rpl,
              icon: Terminal,
              colorClass: "bg-blue-200 text-blue-800",
              filterVal: "JUR_1",
              baseBg: "bg-blue-50",
              borderColor: "border-blue-200",
            })}
            {renderStatCard({
              label: "DKV",
              count: stats.dkv,
              icon: Palette,
              colorClass: "bg-green-200 text-green-800",
              filterVal: "JUR_2",
              baseBg: "bg-green-50",
              borderColor: "border-green-200",
            })}
            {renderStatCard({
              label: "OTO",
              count: stats.oto,
              icon: Settings,
              colorClass: "bg-purple-200 text-purple-800",
              filterVal: "JUR_3",
              baseBg: "bg-purple-50",
              borderColor: "border-purple-200",
            })}
            {renderStatCard({
              label: "TPM",
              count: stats.tpm,
              icon: Cpu,
              colorClass: "bg-gray-300 text-gray-800",
              filterVal: "JUR_4",
              baseBg: "bg-gray-100",
              borderColor: "border-gray-300",
            })}
            {renderStatCard({
              label: "Belum Pilih",
              count: stats.belumMemilih,
              icon: HelpCircle,
              colorClass: "bg-red-200 text-red-800",
              filterVal: "JUR_NONE",
              baseBg: "bg-red-50",
              borderColor: "border-red-200",
            })}
          </div>

          <div className="flex flex-col md:flex-row justify-between gap-4 mb-6 print:hidden">
            <div>
              <h2 className="text-xl font-black flex items-center gap-2">
                <LayoutDashboard className="text-emerald-600" size={20} />{" "}
                {getFilterTitle()}
              </h2>
              <p className="text-gray-500 text-xs mt-1">
                Ditemukan {filteredApplicants.length} siswa sesuai kriteria
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={printLaporan}
                className="bg-white border-2 border-gray-100 p-2.5 rounded-xl hover:bg-gray-50 transition-colors shadow-sm"
              >
                <Printer size={18} />
              </button>
              <button
                onClick={exportExcel}
                className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 active:scale-95 transition-all"
              >
                <FileSpreadsheet size={18} /> Ekspor Database
              </button>
            </div>
          </div>

          <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-4 border-b flex flex-col md:flex-row gap-4 justify-between items-center print:hidden">
              <div className="relative w-full max-w-sm">
                <Search
                  className="absolute left-3 top-3 text-gray-400"
                  size={18}
                />
                <input
                  type="text"
                  placeholder="Cari nama atau NIK..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-gray-50 p-2.5 pl-10 rounded-xl outline-none border border-gray-100 focus:border-emerald-500 transition-all text-sm"
                />
              </div>

              {filterCategory !== "ALL" && (
                <button
                  onClick={() => setFilterCategory("ALL")}
                  className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl transition-all shadow-sm active:scale-95"
                >
                  <XCircle size={14} /> Reset Filter
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-400 font-bold uppercase text-[10px] tracking-widest border-b">
                  <tr>
                    <th className="p-5">No</th>
                    <th className="p-5">Nama / Sekolah</th>
                    <th className="p-5">Identitas</th>
                    <th className="p-5">Jurusan</th>
                    <th className="p-5 text-center">Status</th>
                    <th className="p-5 text-center print:hidden">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredApplicants.length > 0 ? (
                    filteredApplicants.map((app, i) => (
                      <tr
                        key={app.id}
                        className="hover:bg-gray-50/50 transition-colors"
                      >
                        <td className="p-5 text-gray-400 font-medium">
                          {i + 1}
                        </td>
                        <td className="p-5">
                          <div className="font-bold text-gray-900">
                            {app.nama_lengkap}
                          </div>
                          <div className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
                            {app.asal_sekolah}
                          </div>
                        </td>
                        <td className="p-5">
                          <div className="font-medium text-gray-700">
                            {app.nik}
                          </div>
                          <div className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
                            NISN: {app.nisn}
                          </div>
                        </td>
                        <td className="p-5">
                          <span
                            className={`px-3 py-1.5 rounded-lg text-[10px] font-black tracking-wide inline-block shadow-sm ${
                              // PERBAIKAN: Gunakan String(id) agar sinkron dengan Database
                              String(app.id_jurusan) === "1"
                                ? "bg-blue-100 text-blue-700"
                                : String(app.id_jurusan) === "2"
                                  ? "bg-green-100 text-green-700"
                                  : String(app.id_jurusan) === "3"
                                    ? "bg-purple-100 text-purple-700"
                                    : String(app.id_jurusan) === "4"
                                      ? "bg-gray-200 text-gray-700"
                                      : "bg-rose-100 text-rose-700"
                            }`}
                          >
                            {String(app.id_jurusan) === "1"
                              ? "RPL"
                              : String(app.id_jurusan) === "2"
                                ? "DKV"
                                : String(app.id_jurusan) === "3"
                                  ? "OTO"
                                  : String(app.id_jurusan) === "4"
                                    ? "TPM"
                                    : "BELUM MENENTUKAN"}
                          </span>
                        </td>
                        <td className="p-5">
                          <div
                            className={`text-center py-1 rounded-lg text-[10px] font-bold ${app.status_berkas === "Lengkap" ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-orange-50 text-orange-600 border border-orange-100"}`}
                          >
                            Berkas: {app.status_berkas}
                          </div>
                          <div
                            className={`text-center py-1 rounded-lg text-[10px] font-bold mt-1 ${app.status_biaya_pendaftaran === "Lunas" ? "bg-blue-50 text-blue-600 border border-blue-100" : "bg-rose-50 text-rose-600 border border-rose-100"}`}
                          >
                            Biaya: {app.status_biaya_pendaftaran || "Belum"}
                          </div>
                        </td>
                        <td className="p-5 text-center print:hidden">
                          <div className="flex justify-center gap-1">
                            {app.no_hp &&
                              app.no_hp.trim() !== "" &&
                              app.no_hp !== "-" &&
                              (app.status_berkas !== "Lengkap" ||
                                app.status_biaya_pendaftaran !== "Lunas") && (
                                <button
                                  onClick={() => handleWhatsApp(app)}
                                  className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                  title="WhatsApp Detail"
                                >
                                  <MessageCircle size={16} />
                                </button>
                              )}
                            <button
                              onClick={() => handleEditClick(app)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              onClick={() => openDeleteModal(app.id)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="6"
                        className="p-20 text-center text-gray-400 font-bold italic"
                      >
                        Data tidak ditemukan untuk kriteria ini...
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    );
  };

  // --- ROUTER VIEW ---
  switch (view) {
    case "admin":
      return renderAdminDashboardView();
    case "admin-edit":
      return (
        <div className="min-h-screen bg-slate-50 py-10 px-4">
          {renderErrorModal()}
          <div className="max-w-5xl mx-auto bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100">
            <button
              onClick={() => setView("admin")}
              className="mb-6 text-gray-400 flex items-center gap-2 hover:text-emerald-700 transition-colors font-bold group"
            >
              <ArrowLeft
                size={16}
                className="group-hover:-translate-x-1 transition-transform"
              />{" "}
              Kembali ke Dashboard
            </button>
            <h2 className="text-2xl font-black mb-6 border-b pb-4 text-emerald-800 flex items-center gap-3">
              <Edit className="text-emerald-500" /> Edit Data Pendaftar
            </h2>
            {renderFormContent()}
            <div className="mt-12 pt-8 border-t flex flex-col sm:flex-row justify-between items-center gap-4">
              <button
                onClick={() => setView("admin")}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 text-gray-500 font-black text-sm bg-white border-2 border-gray-100 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 rounded-2xl transition-all duration-300 active:scale-95 group"
              >
                <XCircle
                  size={20}
                  className="group-hover:rotate-90 transition-transform duration-300"
                />{" "}
                Batal Perubahan
              </button>
              <button
                onClick={saveEdit}
                className="w-full sm:w-auto bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-black py-4 px-12 rounded-2xl shadow-xl shadow-emerald-600/20 hover:shadow-emerald-600/40 transform hover:-translate-y-1 transition-all flex items-center justify-center gap-2 active:scale-95"
              >
                <Save size={20} /> Simpan Perubahan
              </button>
            </div>
          </div>
        </div>
      );
    case "user-form":
      return (
        <div className="min-h-screen bg-slate-50 py-10 px-4 relative">
          {renderErrorModal()}
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-black text-emerald-900">
                Formulir Pendaftaran
              </h2>
              <p className="text-gray-500 font-bold mt-1">
                SMK Al-Basthomi Loceret Nganjuk
              </p>
            </div>
            {renderFormContent()}
            <div className="flex flex-col sm:flex-row justify-between items-center mt-12 gap-4">
              <button
                onClick={handleLogout}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 text-gray-500 font-black text-sm bg-white border-2 border-gray-100 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 rounded-2xl transition-all duration-300 active:scale-95 group shadow-sm"
              >
                <XCircle
                  size={20}
                  className="group-hover:rotate-90 transition-transform duration-300"
                />{" "}
                Batal & Keluar
              </button>
              <button
                onClick={validateUserForm}
                className="w-full sm:w-auto bg-gradient-to-r from-emerald-600 to-emerald-500 text-white px-12 py-4 rounded-2xl font-black shadow-xl shadow-emerald-500/20 hover:shadow-emerald-500/40 transform hover:-translate-y-1 transition-all flex items-center justify-center gap-2 active:scale-95"
              >
                Review & Lanjutkan <ArrowRight size={20} />
              </button>
            </div>
          </div>
        </div>
      );
    case "user-review":
      return renderUserReviewView();
    case "success":
      return (
        <div className="min-h-screen flex items-center justify-center p-4 text-center bg-slate-50">
          <div className="bg-white p-12 rounded-[3rem] shadow-2xl max-w-sm border border-emerald-50">
            <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-8 animate-bounce">
              <CheckCircle size={48} />
            </div>
            <h2 className="text-2xl font-black mb-3 text-gray-900">
              Pendaftaran Berhasil!
            </h2>
            <p className="text-gray-500 text-sm mb-10 leading-relaxed">
              Data Anda telah kami simpan. Silakan lengkapi berkas fisik di
              kantor panitia SPMB SMK Al-Basthomi.
            </p>
            <button
              onClick={handleLogout}
              className="w-full bg-gray-900 text-white py-4 rounded-2xl font-black hover:bg-black transition-all shadow-lg active:scale-95"
            >
              Kembali ke Beranda
            </button>
          </div>
        </div>
      );
    default:
      return renderLoginView();
  }
}
