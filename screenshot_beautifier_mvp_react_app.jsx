import { useRef, useState } from "react"

export default function ScreenshotBeautifierApp() {
  const [image, setImage] = useState(null)
  const [padding, setPadding] = useState(40)
  const [radius, setRadius] = useState(24)
  const [gradient, setGradient] = useState(
    "from-violet-500 to-fuchsia-500"
  )
  const [frame, setFrame] = useState("browser")
  const [watermark, setWatermark] = useState(true)
  const [copied, setCopied] = useState(false)
  const [customColor, setCustomColor] = useState("#8b5cf6")
  const [useCustomColor, setUseCustomColor] = useState(false)
  const [enhanceColors, setEnhanceColors] = useState(true)
  const [aspectRatio, setAspectRatio] = useState("16/9")
  const [isDragging, setIsDragging] = useState(false)
  const [batchImages, setBatchImages] = useState([])
  const [batchMode, setBatchMode] = useState(false)
  const [processingBatch, setProcessingBatch] = useState(false)
  const [isProUser, setIsProUser] = useState(
    typeof window !== "undefined" &&
      localStorage.getItem("shotglow_pro") === "true"
  )

  const fileInputRef = useRef(null)

  const gradients = [
    "from-violet-500 to-fuchsia-500",
    "from-cyan-500 to-blue-500",
    "from-orange-400 to-red-500",
    "from-emerald-400 to-teal-600",
  ]

  const processFile = (file) => {
    if (!file) return

    const reader = new FileReader()

    reader.onload = () => {
      setImage(reader.result)
    }

    reader.readAsDataURL(file)
  }

  const processBatchFiles = (files) => {
    const imageFiles = Array.from(files)

    const processed = imageFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      name: file.name,
    }))

    setBatchImages(processed)
    setBatchMode(processed.length > 0)

    if (processed[0]) {
      setImage(processed[0].preview)
    }
  }

  const handleUpload = (e) => {
    const files = e.target.files

    if (!files?.length) return

    if (files.length > 1) {
      processBatchFiles(files)
    } else {
      processFile(files[0])
      setBatchMode(false)
      setBatchImages([])
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)

    const files = e.dataTransfer.files

    if (!files?.length) return

    if (files.length > 1) {
      processBatchFiles(files)
    } else {
      processFile(files[0])
      setBatchMode(false)
      setBatchImages([])
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const getCanvas = async () => {
    const preview = document.getElementById("export-area")

    if (!preview) return null

    const html2canvas = (await import("html2canvas")).default

    return await html2canvas(preview, {
      backgroundColor: null,
      scale: 2,
      useCORS: true,
    })
  }

  const exportImage = async () => {
    const canvas = await getCanvas()

    if (!canvas) return

    const link = document.createElement("a")
    link.download = "shotglow-export.png"
    link.href = canvas.toDataURL("image/png")
    link.click()
  }

  const copyToClipboard = async () => {
    try {
      const canvas = await getCanvas()

      if (!canvas) return

      canvas.toBlob(async (blob) => {
        if (!blob) return

        await navigator.clipboard.write([
          new ClipboardItem({
            "image/png": blob,
          }),
        ])

        setCopied(true)

        setTimeout(() => {
          setCopied(false)
        }, 2000)
      })
    } catch (error) {
      console.error(error)
    }
  }

  const exportBatch = async () => {
    setProcessingBatch(true)

    try {
      const JSZip = (await import("jszip")).default
      const zip = new JSZip()

      const html2canvas = (await import("html2canvas")).default

      for (let i = 0; i < batchImages.length; i++) {
        setImage(batchImages[i].preview)

        await new Promise((resolve) => setTimeout(resolve, 300))

        const preview = document.getElementById("export-area")

        if (!preview) continue

        const canvas = await html2canvas(preview, {
          backgroundColor: null,
          scale: 2,
          useCORS: true,
        })

        const blob = await new Promise((resolve) =>
          canvas.toBlob(resolve, "image/png")
        )

        if (blob) {
          zip.file(`shotglow-${i + 1}.png`, blob)
        }
      }

      const content = await zip.generateAsync({ type: "blob" })

      const link = document.createElement("a")
      link.href = URL.createObjectURL(content)
      link.download = "shotglow-exports.zip"
      link.click()
    } catch (error) {
      console.error(error)
    }

    setProcessingBatch(false)
  }

  const upgradeToPro = () => {
    window.location.href = "https://buy.stripe.com/test_14A5kC2example"
  }

  const unlockProLocally = () => {
    localStorage.setItem("shotglow_pro", "true")
    setIsProUser(true)
  }

  const isSuccessPage =
    typeof window !== "undefined" &&
    window.location.pathname === "/success"

  if (isSuccessPage && !isProUser) {
    unlockProLocally()
  }

  const resetSettings = () => {
    setPadding(40)
    setRadius(24)
    setGradient("from-violet-500 to-fuchsia-500")
    setFrame("browser")
    setWatermark(true)
    setAspectRatio("16/9")
    setEnhanceColors(true)
    setUseCustomColor(false)
    setCustomColor("#8b5cf6")
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-6">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-8 items-start">
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 shadow-2xl sticky top-6">
          <div className="mb-8">
            {isProUser && (
              <div className="mb-5 inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 rounded-full px-4 py-2 text-sm font-medium">
                <span>✨</span>
                <span>ShotGlow Pro Activated</span>
              </div>
            )}
            <div className="inline-flex items-center gap-2 bg-zinc-800 border border-zinc-700 rounded-full px-4 py-2 text-sm text-zinc-300 mb-5">
              <span>⚡</span>
              <span>Create stunning screenshots with AI-powered styling</span>
            </div>

            <h1 className="text-5xl font-bold tracking-tight mb-4 leading-tight">
              ShotGlow
            </h1>

            <p className="text-zinc-400 text-lg leading-relaxed max-w-lg">
              Transform ordinary screenshots into polished, vibrant visuals for social media, portfolios, product launches and presentations.
            </p>
          </div>

          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4">
                <div className="text-2xl mb-2">⚡</div>
                <h3 className="font-semibold mb-1">Instant Preview</h3>
                <p className="text-sm text-zinc-500">
                  Real-time visual editing.
                </p>
              </div>

              <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4">
                <div className="text-2xl mb-2">🎨</div>
                <h3 className="font-semibold mb-1">Beautiful Themes</h3>
                <p className="text-sm text-zinc-500">
                  Modern gradients and styles.
                </p>
              </div>

              <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4">
                <div className="text-2xl mb-2">🚀</div>
                <h3 className="font-semibold mb-1">Fast Export</h3>
                <p className="text-sm text-zinc-500">
                  Export premium social-ready screenshots instantly.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-sm text-zinc-400 mb-3">
                Upload Screenshot
              </label>

              <div
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                className={`border-2 border-dashed transition-all duration-300 rounded-3xl p-10 text-center cursor-pointer hover:bg-zinc-900 ${
                  isDragging
                    ? "border-violet-400 bg-violet-500/10 scale-[1.02]"
                    : "border-zinc-700 hover:border-zinc-500 bg-zinc-950/40"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={handleUpload}
                />

                <div className="text-6xl mb-4">🖼️</div>

                <p className="text-zinc-200 font-semibold text-lg mb-2">
                  Click to upload screenshot
                </p>

                <p className="text-sm text-zinc-500">
                  PNG, JPG or WEBP supported
                </p>

                <p className="text-xs text-zinc-600 mt-3">
                  Drag & drop supported
                </p>

                <p className="text-xs text-violet-400 mt-2">
                  Upload multiple screenshots for batch processing
                </p>
              </div>
            </div>

            {batchMode && (
              <div className="bg-violet-500/10 border border-violet-500/20 rounded-3xl p-5">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div>
                    <h3 className="font-semibold text-violet-300 mb-1">
                      Batch Processing Enabled
                    </h3>

                    <p className="text-sm text-zinc-400">
                      {batchImages.length} screenshots ready for export
                    </p>
                  </div>

                  <button
                    onClick={exportBatch}
                    disabled={processingBatch}
                    className="bg-violet-500 hover:bg-violet-400 disabled:opacity-50 transition-all rounded-2xl px-6 py-3 font-semibold text-white"
                  >
                    {processingBatch
                      ? "Processing..."
                      : "Export ZIP"}
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-3 mt-5">
                  {batchImages.slice(0, 8).map((item, index) => (
                    <button
                      key={index}
                      onClick={() => setImage(item.preview)}
                      className="aspect-square rounded-2xl overflow-hidden border border-zinc-800 hover:border-violet-400 transition-all"
                    >
                      <img
                        src={item.preview}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm text-zinc-400">Padding</label>
                  <span className="text-sm text-zinc-500">{padding}px</span>
                </div>

                <input
                  type="range"
                  min="0"
                  max="120"
                  value={padding}
                  onChange={(e) => setPadding(Number(e.target.value))}
                  className="w-full accent-white"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm text-zinc-400">
                    Corner Radius
                  </label>
                  <span className="text-sm text-zinc-500">{radius}px</span>
                </div>

                <input
                  type="range"
                  min="0"
                  max="50"
                  value={radius}
                  onChange={(e) => setRadius(Number(e.target.value))}
                  className="w-full accent-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-zinc-400 mb-4">
                Aspect Ratio
              </label>

              <div className="grid grid-cols-3 gap-4 mb-8">
                {[
                  { label: "16:9", value: "16/9" },
                  { label: "1:1", value: "1/1" },
                  { label: "4:5", value: "4/5" },
                ].map((ratio) => (
                  <button
                    key={ratio.value}
                    onClick={() => setAspectRatio(ratio.value)}
                    className={`rounded-2xl border p-4 transition-all font-medium ${
                      aspectRatio === ratio.value
                        ? "border-white bg-zinc-800"
                        : "border-zinc-800 bg-zinc-950"
                    }`}
                  >
                    {ratio.label}
                  </button>
                ))}
              </div>

              <label className="block text-sm text-zinc-400 mb-4">
                Frame Style
              </label>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <button
                  onClick={() => setFrame("browser")}
                  className={`flex items-center justify-center gap-2 rounded-2xl border p-4 transition-all ${
                    frame === "browser"
                      ? "border-white bg-zinc-800"
                      : "border-zinc-800 bg-zinc-950"
                  }`}
                >
                  <span>🖥️</span>
                  <span>Browser Frame</span>
                </button>

                <button
                  onClick={() => setFrame("mobile")}
                  className={`flex items-center justify-center gap-2 rounded-2xl border p-4 transition-all ${
                    frame === "mobile"
                      ? "border-white bg-zinc-800"
                      : "border-zinc-800 bg-zinc-950"
                  }`}
                >
                  <span>📱</span>
                  <span>Mobile Frame</span>
                </button>
              </div>

              <label className="block text-sm text-zinc-400 mb-4">
                Background Style
              </label>

              <div className="flex items-center justify-between bg-zinc-950 border border-zinc-800 rounded-2xl p-4 mb-6">
                <div>
                  <h3 className="font-medium mb-1">Auto Color Enhance</h3>
                  <p className="text-sm text-zinc-500">
                    Make screenshots more vibrant automatically.
                  </p>
                </div>

                <button
                  onClick={() => setEnhanceColors(!enhanceColors)}
                  className={`w-14 h-8 rounded-full transition-all relative ${
                    enhanceColors ? "bg-white" : "bg-zinc-700"
                  }`}
                >
                  <div
                    className={`absolute top-1 w-6 h-6 rounded-full bg-black transition-all ${
                      enhanceColors ? "left-7" : "left-1"
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center gap-4 mb-6">
                <input
                  type="color"
                  value={customColor}
                  onChange={(e) => {
                    setCustomColor(e.target.value)
                    setUseCustomColor(true)
                  }}
                  className="w-16 h-16 rounded-2xl overflow-hidden bg-transparent border border-zinc-700 cursor-pointer"
                />

                <div>
                  <h3 className="font-medium mb-1">Custom Background</h3>
                  <p className="text-sm text-zinc-500">
                    Pick your own background color.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {gradients.map((item) => (
                  <button
                    key={item}
                    onClick={() => {
                      setGradient(item)
                      setUseCustomColor(false)
                    }}
                    className={`h-20 rounded-3xl bg-gradient-to-br ${item} transition-all duration-300 border-2 ${
                      gradient === item
                        ? "border-white scale-105"
                        : "border-transparent"
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between bg-zinc-950 border border-zinc-800 rounded-2xl p-4">
              <div>
                <h3 className="font-medium mb-1">Watermark</h3>
                <p className="text-sm text-zinc-500">
                  Add subtle branding to exports.
                </p>
              </div>

              <button
                onClick={() => setWatermark(!watermark)}
                className={`w-14 h-8 rounded-full transition-all relative ${
                  watermark ? "bg-white" : "bg-zinc-700"
                }`}
              >
                <div
                  className={`absolute top-1 w-6 h-6 rounded-full bg-black transition-all ${
                    watermark ? "left-7" : "left-1"
                  }`}
                />
              </button>
            </div>

            {!isProUser && (
              <button
                onClick={upgradeToPro}
                className="w-full bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:opacity-90 transition-all rounded-3xl p-5 text-left shadow-xl"
              >
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div>
                    <h3 className="text-xl font-bold mb-1">
                      Upgrade to ShotGlow Pro
                    </h3>

                    <p className="text-white/80 text-sm">
                      Remove watermark • Unlimited exports • Premium creator tools
                    </p>
                  </div>

                  <div className="bg-white text-black rounded-2xl px-5 py-3 font-bold text-lg shadow-lg">
                    €4.99
                  </div>
                </div>
              </button>
            )}

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={resetSettings}
                className="flex-1 min-w-[120px] bg-zinc-800 hover:bg-zinc-700 transition-all rounded-2xl py-4 font-medium"
              >
                Reset
              </button>

              <button
                onClick={copyToClipboard}
                className="bg-zinc-800 hover:bg-zinc-700 transition-all rounded-2xl px-5 py-4 font-medium"
              >
                {copied ? "✅" : "📋"}
              </button>

              <button
                onClick={exportImage}
                className="flex-1 min-w-[160px] bg-white text-black hover:bg-zinc-200 transition-all rounded-2xl py-4 font-semibold shadow-lg flex items-center justify-center gap-2"
              >
                <span>⬇️</span>
                <span>Export PNG</span>
              </button>
            </div>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 shadow-2xl flex items-center justify-center overflow-hidden min-h-[700px]">
          <div
            id="export-area"
            className={`relative w-full rounded-[40px] transition-all duration-500 shadow-2xl ${
              useCustomColor ? "" : `bg-gradient-to-br ${gradient}`
            }`}
            style={{
              padding: `${padding}px`,
              background: useCustomColor ? customColor : undefined,
              aspectRatio,
            }}
          >
            <div
              className={`w-full overflow-hidden bg-zinc-950 shadow-[0_40px_80px_rgba(0,0,0,0.45)] border border-white/10 ${
                frame === "mobile" ? "max-w-[320px] mx-auto" : ""
              }`}
              style={{ borderRadius: `${radius}px` }}
            >
              {frame === "browser" ? (
                <div className="h-10 bg-zinc-900 border-b border-zinc-800 flex items-center px-4 gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-400"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                  <div className="w-3 h-3 rounded-full bg-green-400"></div>
                </div>
              ) : (
                <div className="h-8 flex justify-center items-center bg-black">
                  <div className="w-20 h-2 rounded-full bg-zinc-700"></div>
                </div>
              )}

              <div className="bg-zinc-950 flex items-center justify-center min-h-[400px]">
                {image ? (
                  <img
                    src={image}
                    alt="Uploaded screenshot"
                    className="w-full object-contain"
                    style={{
                      filter: enhanceColors
                        ? "saturate(1.2) contrast(1.05) brightness(1.02)"
                        : "none",
                    }}
                  />
                ) : (
                  <div className="text-center px-8 py-20">
                    <div className="text-6xl mb-6">🚀</div>

                    <h2 className="text-2xl font-semibold text-zinc-200 mb-3">
                      Your ShotGlow preview will appear here
                    </h2>

                    <p className="text-zinc-500 max-w-md mx-auto leading-relaxed">
                      Upload a screenshot to instantly transform it into a
                      beautiful ShotGlow-ready visual.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {!isProUser && watermark && (
              <div className="absolute bottom-6 right-6 bg-black/60 backdrop-blur-md border border-white/10 rounded-full px-4 py-2 text-sm text-zinc-300 flex items-center gap-2 z-20">
                <span>⚡</span>
                <span>Powered by ShotGlow</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
