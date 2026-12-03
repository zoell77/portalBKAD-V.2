import { useRef, useState, type ChangeEvent, type CSSProperties, type DragEvent, type FormEvent } from "react"

export type JenisPenyampaian = "Saran / Masukan" | "Pengaduan" | "Konsultasi"

export type ComplaintPayload = {
  anonymous: boolean
  namaLengkap: string
  noHp: string
  email: string
  jenis: JenisPenyampaian
  kategori: string
  judul: string
  uraian: string
  files: File[]
  agreed: boolean
}

const JENIS_OPTIONS: JenisPenyampaian[] = ["Saran / Masukan", "Pengaduan", "Konsultasi"]

const KATEGORI_OPTIONS = [
  "Aplikasi SAPAR (sapar.bkad.online)",
  "Layanan Cloud BKAD (cloud.bkad.online)",
  "Portal SOREANG / DAPDA (soreang.dapda.id)",
  "Layanan SIAP BKAD (siap-bkad.bandungkab.go.id)",
  "SIMASKET / Penatausahaan BMD",
  "SIDESA (sidesa-kabbandung.dapda.id)",
  "Pengelolaan Keuangan & Anggaran",
  "Layanan Umum BKAD",
]

const MAX_FILE_BYTES = 10 * 1024 * 1024
const ALLOWED_EXT = /\.(pdf|jpe?g|png)$/i
const MAX_URAIAN = 1000

function formatBytes(bytes: number) {
  if (bytes < 1024) return bytes + " B"
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB"
  return (bytes / (1024 * 1024)).toFixed(2) + " MB"
}

export function ComplaintSection({ onSubmitPayload }: { onSubmitPayload?: (payload: ComplaintPayload) => void }) {
  const fileInput = useRef(null as HTMLInputElement | null)
  const [anonymous, setAnonymous] = useState(false)
  const [namaLengkap, setNamaLengkap] = useState("")
  const [noHp, setNoHp] = useState("")
  const [email, setEmail] = useState("")
  const [jenis, setJenis] = useState<JenisPenyampaian>("Saran / Masukan")
  const [kategori, setKategori] = useState("")
  const [judul, setJudul] = useState("")
  const [uraian, setUraian] = useState("")
  const [files, setFiles] = useState<File[]>([])
  const [agreed, setAgreed] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [fileError, setFileError] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState<ComplaintPayload | null>(null)

  const addFiles = (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return
    const next: File[] = [...files]
    const rejected: string[] = []
    for (const file of Array.from(incoming)) {
      if (!ALLOWED_EXT.test(file.name)) {
        rejected.push(file.name + " (format harus PDF, JPG, JPEG, atau PNG)")
        continue
      }
      if (file.size > MAX_FILE_BYTES) {
        rejected.push(file.name + " (melebihi batas 10 MB)")
        continue
      }
      const dup = next.some((f) => f.name === file.name && f.size === file.size)
      if (!dup) next.push(file)
    }
    setFiles(next)
    setFileError(rejected.length > 0 ? "Sebagian berkas ditolak: " + rejected.join(", ") : "")
  }

  const onFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    addFiles(e.target.files)
    e.target.value = ""
  }

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragging(false)
    addFiles(e.dataTransfer.files)
  }

  const removeFile = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx))
    setFileError("")
  }

  const resetForm = () => {
    setAnonymous(false)
    setNamaLengkap("")
    setNoHp("")
    setEmail("")
    setJenis("Saran / Masukan")
    setKategori("")
    setJudul("")
    setUraian("")
    setFiles([])
    setAgreed(false)
    setFileError("")
    setErrors({})
    setSubmitted(null)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const nextErrors: Record<string, string> = {}

    if (!anonymous) {
      if (!namaLengkap.trim()) nextErrors.namaLengkap = "Nama lengkap wajib diisi kecuali disampaikan secara anonim."
      if (!noHp.trim()) nextErrors.noHp = "Nomor HP / WhatsApp wajib diisi."
      else if (!/^[0-9+\-\s()]{8,18}$/.test(noHp.trim())) nextErrors.noHp = "Masukkan format nomor HP / WhatsApp yang valid."
      if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) nextErrors.email = "Format email tidak valid."
    }
    if (!kategori) nextErrors.kategori = "Pilih kategori layanan terlebih dahulu."
    if (!judul.trim()) nextErrors.judul = "Judul saran atau pengaduan wajib diisi."
    if (!uraian.trim()) nextErrors.uraian = "Uraian / kronologi wajib diisi."
    if (!agreed) nextErrors.agreed = "Centang pernyataan kebenaran informasi sebelum mengirim."

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const payload: ComplaintPayload = {
      anonymous,
      namaLengkap: anonymous ? "Anonim" : namaLengkap.trim(),
      noHp: anonymous ? "" : noHp.trim(),
      email: anonymous ? "" : email.trim(),
      jenis,
      kategori,
      judul: judul.trim(),
      uraian: uraian.trim(),
      files,
      agreed,
    }
    onSubmitPayload?.(payload)
    setSubmitted(payload)
  }

  return (
    <section className="hj-fb-sec" data-spy="pengaduan" id="hj-pengaduan">
      <div className="hj-fb-intro">
        <span className="hj-pill" data-rv="">
          Pengaduan / Saran
        </span>
        <h2 className="hj-h2" data-rv="" style={{ "--rd": "90ms" } as CSSProperties}>
          Sampaikan <span className="hj-serif">Pengaduan</span>
          <br />
          atau <span className="hj-serif">Saran</span> Anda.
        </h2>
        <p className="hj-fb-sub" data-rv="" style={{ "--rd": "160ms" } as CSSProperties}>
          Saluran aspirasi resmi untuk peningkatan kualitas layanan keuangan dan pengelolaan aset daerah BKAD Kabupaten Bandung.
        </p>
      </div>

      <form className="hj-fb-card" onSubmit={handleSubmit} noValidate data-rv="" style={{ "--rd": "220ms" } as CSSProperties}>
        {/* A. Identitas Pelapor */}
        <div className="hj-fb-group">
          <div className="hj-fb-head">
            <span className="hj-fb-hicon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20a8 8 0 0 1 16 0" />
              </svg>
            </span>
            <h3>A. Identitas Pelapor</h3>
          </div>

          <div className="hj-fb-anonbar">
            <label className="hj-fb-check-inline">
              <input
                type="checkbox"
                checked={anonymous}
                onChange={(e) => {
                  const checked = e.target.checked
                  setAnonymous(checked)
                  if (checked) {
                    setErrors((prev) => ({ ...prev, namaLengkap: "", noHp: "", email: "" }))
                  }
                }}
              />
              <span>Sampaikan secara anonim</span>
            </label>
            {anonymous && (
              <p className="hj-fb-anonnote">
                Identitas pelapor disembunyikan. Laporan akan dikirim tanpa nama, nomor HP, maupun email.
              </p>
            )}
          </div>

          {!anonymous && (
            <div className="hj-fb-grid">
              <div className="hj-fb-field hj-fb-span2">
                <label htmlFor="fb-nama">
                  Nama Lengkap <span className="hj-fb-req">*</span>
                </label>
                <div className="hj-fb-inputwrap" data-err={errors.namaLengkap ? "" : undefined}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M5 20a7 7 0 0 1 14 0" />
                  </svg>
                  <input
                    id="fb-nama"
                    type="text"
                    value={namaLengkap}
                    onChange={(e) => setNamaLengkap(e.target.value)}
                    placeholder="Masukkan nama lengkap"
                  />
                </div>
                {errors.namaLengkap && <span className="hj-fb-err">{errors.namaLengkap}</span>}
              </div>

              <div className="hj-fb-field">
                <label htmlFor="fb-hp">
                  Nomor HP / WhatsApp <span className="hj-fb-req">*</span>
                </label>
                <div className="hj-fb-inputwrap" data-err={errors.noHp ? "" : undefined}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92Z" />
                  </svg>
                  <input
                    id="fb-hp"
                    type="tel"
                    value={noHp}
                    onChange={(e) => setNoHp(e.target.value)}
                    placeholder="Contoh: 08xxxxxxxxxx"
                  />
                </div>
                {errors.noHp && <span className="hj-fb-err">{errors.noHp}</span>}
              </div>

              <div className="hj-fb-field">
                <label htmlFor="fb-email">Email (opsional)</label>
                <div className="hj-fb-inputwrap" data-err={errors.email ? "" : undefined}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="5" width="18" height="14" rx="2.5" />
                    <path d="m3 7 9 6 9-6" />
                  </svg>
                  <input
                    id="fb-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Contoh: nama@email.com"
                  />
                </div>
                {errors.email && <span className="hj-fb-err">{errors.email}</span>}
              </div>
            </div>
          )}
        </div>

        {/* B. Informasi Saran / Pengaduan */}
        <div className="hj-fb-group">
          <div className="hj-fb-head">
            <span className="hj-fb-hicon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="4" y="3" width="16" height="18" rx="2.5" />
                <path d="M8 8h8M8 12h8M8 16h5" />
              </svg>
            </span>
            <h3>B. Informasi Saran / Pengaduan</h3>
          </div>

          <div className="hj-fb-rows">
            <div className="hj-fb-row">
              <span className="hj-fb-rowlabel">
                Jenis Penyampaian <span className="hj-fb-req">*</span>
              </span>
              <div className="hj-fb-radios" role="radiogroup" aria-label="Jenis Penyampaian">
                {JENIS_OPTIONS.map((opt) => (
                  <label key={opt} className="hj-fb-radio" data-on={jenis === opt ? "" : undefined}>
                    <input
                      type="radio"
                      name="jenis-penyampaian"
                      value={opt}
                      checked={jenis === opt}
                      onChange={() => setJenis(opt)}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="hj-fb-row">
              <label className="hj-fb-rowlabel" htmlFor="fb-kategori">
                Kategori Layanan <span className="hj-fb-req">*</span>
              </label>
              <div>
                <div className="hj-fb-selectwrap" data-err={errors.kategori ? "" : undefined}>
                  <select id="fb-kategori" value={kategori} onChange={(e) => setKategori(e.target.value)}>
                    <option value="">Pilih kategori layanan</option>
                    {KATEGORI_OPTIONS.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </div>
                {errors.kategori && <span className="hj-fb-err">{errors.kategori}</span>}
              </div>
            </div>

            <div className="hj-fb-row">
              <label className="hj-fb-rowlabel" htmlFor="fb-judul">
                Judul <span className="hj-fb-req">*</span>
              </label>
              <div>
                <div className="hj-fb-inputwrap" data-err={errors.judul ? "" : undefined}>
                  <input
                    id="fb-judul"
                    type="text"
                    value={judul}
                    onChange={(e) => setJudul(e.target.value)}
                    placeholder="Tulis judul saran/pengaduan secara singkat"
                  />
                </div>
                {errors.judul && <span className="hj-fb-err">{errors.judul}</span>}
              </div>
            </div>

            <div className="hj-fb-row hj-fb-rowtop">
              <label className="hj-fb-rowlabel" htmlFor="fb-uraian">
                Uraian / Kronologi <span className="hj-fb-req">*</span>
              </label>
              <div>
                <div className="hj-fb-textareawrap" data-err={errors.uraian ? "" : undefined}>
                  <textarea
                    id="fb-uraian"
                    rows={4}
                    maxLength={MAX_URAIAN}
                    value={uraian}
                    onChange={(e) => setUraian(e.target.value)}
                    placeholder="Jelaskan secara lengkap: permasalahan, waktu, tempat, dan pihak terkait..."
                  />
                </div>
                <div className="hj-fb-countrow">
                  {errors.uraian ? <span className="hj-fb-err">{errors.uraian}</span> : <span />}
                  <span className="hj-fb-count">{uraian.length.toLocaleString("id-ID")} / 1.000 karakter</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* C. Dokumen / Bukti Pendukung */}
        <div className="hj-fb-group">
          <div className="hj-fb-head">
            <span className="hj-fb-hicon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
              </svg>
            </span>
            <h3>C. Dokumen / Bukti Pendukung</h3>
          </div>

          <div
            className="hj-fb-drop"
            data-drag={dragging ? "" : undefined}
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
          >
            <div className="hj-fb-drop-info">
              <span className="hj-fb-cloud" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7 18a4.5 4.5 0 0 1-.4-8.98A5.5 5.5 0 0 1 17.3 10a4 4 0 0 1 .7 7.94" />
                  <path d="M12 19v-7m0 0-3 3m3-3 3 3" />
                </svg>
              </span>
              <div>
                <strong>Unggah Dokumen / Bukti Pendukung</strong>
                <span>Format: PDF, JPG, JPEG, PNG (maks. 10 MB per file)</span>
              </div>
            </div>
            <input
              ref={fileInput}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              multiple
              hidden
              onChange={onFileChange}
            />
            <button type="button" className="hj-fb-pick" onClick={() => fileInput.current?.click()}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
              </svg>
              Pilih File
            </button>
          </div>

          {fileError && <p className="hj-fb-err">{fileError}</p>}

          {files.length > 0 && (
            <ul className="hj-fb-files" aria-label="Berkas terpilih">
              {files.map((f, idx) => (
                <li key={f.name + "-" + f.size}>
                  <span>{f.name + " (" + formatBytes(f.size) + ")"}</span>
                  <button type="button" onClick={() => removeFile(idx)} aria-label={"Hapus " + f.name}>
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}

          <label className="hj-fb-agree">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
            <span>
              Saya menyatakan bahwa informasi dan dokumen yang disampaikan adalah benar serta dapat dipertanggungjawabkan.{" "}
              <span className="hj-fb-req">*</span>
            </span>
          </label>
          {errors.agreed && <span className="hj-fb-err">{errors.agreed}</span>}

          <div className="hj-fb-actions">
            <button type="button" className="hj-fb-reset" onClick={resetForm}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                <path d="M3 3v5h5" />
              </svg>
              Bersihkan Formulir
            </button>
            <button type="submit" className="hj-fb-submit">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m22 2-7 20-4-9-9-4 20-7Z" />
                <path d="M22 2 11 13" />
              </svg>
              Kirim Saran / Pengaduan
            </button>
          </div>

          {submitted && (
            <div className="hj-fb-done" role="status" aria-live="polite">
              <div>
                <strong>Formulir siap dikirim (Mode Frontend)</strong>
                <p>
                  {submitted.jenis} mengenai <b>{submitted.kategori}</b> berjudul &ldquo;{submitted.judul}&rdquo; atas nama{" "}
                  <b>{submitted.namaLengkap}</b>
                  {submitted.files.length > 0 ? " dengan " + submitted.files.length + " lampiran" : ""} telah tervalidasi dan siap dihubungkan ke endpoint backend{" "}
                  <code>sapar.bkad.online</code>.
                </p>
              </div>
              <button type="button" onClick={resetForm}>
                Buat Baru
              </button>
            </div>
          )}
        </div>
      </form>
    </section>
  )
}
