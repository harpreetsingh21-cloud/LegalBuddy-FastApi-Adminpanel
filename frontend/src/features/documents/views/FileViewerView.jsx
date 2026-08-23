import { useEffect, useState, useRef } from 'react'
import { FileText, Download, Loader2, Type, Code } from 'lucide-react'
import { documentAPI, fetchFileAsBlob } from '../../../shared/utils/api'

function classifyLine(line) {
  const trimmed = line.trim()
  if (!trimmed) return 'empty'
  if (/^THE\s+[A-Z\s,]+ACT\s*,?\s*\d{4}$/.test(trimmed)) return 'title'
  if (trimmed.length > 30 && trimmed === trimmed.toUpperCase() && !trimmed.includes('.')) return 'subtitle'
  if (/^CHAPTER\s+[IVX\d]+/.test(trimmed.toUpperCase())) return 'chapter'
  if (/^\d+[A-Z]?\.\s+/.test(trimmed)) return 'section'
  if (/^\([a-zA-Z\d]+\)\s+/.test(trimmed)) return 'subsection'
  if (/^PART\s+[A-Z\d]+/.test(trimmed.toUpperCase())) return 'part'
  if (/^SCHEDULE\s+[A-Z\d]+/.test(trimmed.toUpperCase())) return 'schedule'
  return 'body'
}

function FormattedText({ text }) {
  const lines = text.split('\n')
  return (
    <div className="space-y-0">
      {lines.map((line, i) => {
        const type = classifyLine(line)
        const trimmed = line.trim()
        switch (type) {
          case 'title':
            return <h1 key={i} className="text-2xl md:text-3xl font-bold text-center text-orange-600 dark:text-orange-400 mt-6 mb-4 tracking-wide">{trimmed}</h1>
          case 'subtitle':
            return <h2 key={i} className="text-sm font-bold text-center text-gray-500 dark:text-gray-500 uppercase tracking-[0.2em] mt-4 mb-6">{trimmed}</h2>
          case 'chapter':
            return <h3 key={i} className="text-lg font-bold text-orange-700 dark:text-orange-300 mt-8 mb-3 uppercase tracking-wider border-b border-orange-300 dark:border-orange-500/20 pb-2">{trimmed}</h3>
          case 'part':
            return <h3 key={i} className="text-base font-bold text-orange-700 dark:text-orange-300 mt-6 mb-2 uppercase tracking-wider">{trimmed}</h3>
          case 'schedule':
            return <h3 key={i} className="text-base font-bold text-emerald-600 dark:text-emerald-400 mt-6 mb-2 uppercase tracking-wider">{trimmed}</h3>
          case 'section':
            return (
              <p key={i} className="text-sm text-gray-800 dark:text-gray-200 mt-3 mb-1 pl-2 border-l-2 border-orange-400 dark:border-orange-500/30">
                <span className="font-semibold text-orange-600 dark:text-orange-400">{trimmed.match(/^\d+[A-Z]?\./)?.[0]}</span>
                {trimmed.replace(/^\d+[A-Z]?\.\s*/, ' ')}
              </p>
            )
          case 'subsection':
            return (
              <p key={i} className="text-sm text-gray-600 dark:text-gray-300 mt-1 mb-1 pl-6">
                <span className="text-orange-600/70 dark:text-orange-500/70 font-medium">{trimmed.match(/^\([a-zA-Z\d]+\)/)?.[0]}</span>
                {trimmed.replace(/^\([a-zA-Z\d]+\)\s*/, ' ')}
              </p>
            )
          case 'empty':
            return <div key={i} className="h-3" />
          default:
            return <p key={i} className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed mt-1">{trimmed}</p>
        }
      })}
    </div>
  )
}

export default function FileViewerView({ docId, filename, onClose }) {
  const [text, setText] = useState('')
  const [pdfUrl, setPdfUrl] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [formatted, setFormatted] = useState(true)
  const containerRef = useRef(null)
  const prevPdfUrl = useRef(null)

  const lower = filename ? filename.toLowerCase() : ''
  const isPdf = lower.endsWith('.pdf')
  const isDocx = lower.endsWith('.docx')
  const isTxt = lower.endsWith('.txt')
  const fileUrl = documentAPI.fileUrl(docId)
  const downloadUrl = documentAPI.downloadUrl(docId)

  useEffect(() => {
    if (!docId) return
    setLoading(true)
    setError(null)

    if (isPdf) {
      fetchFileAsBlob(docId)
        .then(function (blob) {
          var url = URL.createObjectURL(blob)
          if (prevPdfUrl.current) {
            URL.revokeObjectURL(prevPdfUrl.current)
          }
          prevPdfUrl.current = url
          setPdfUrl(url)
        })
        .catch(function (err) {
          setError(err.message || 'Could not load PDF')
        })
        .finally(function () {
          setLoading(false)
        })
    } else if (isTxt) {
      fetchFileAsBlob(docId)
        .then(function (blob) {
          return blob.text()
        })
        .then(setText)
        .catch(function () {
          setError('Could not read file.')
        })
        .finally(function () {
          setLoading(false)
        })
    } else if (isDocx) {
      fetchFileAsBlob(docId)
        .then(function (blob) {
          return blob.arrayBuffer()
        })
        .then(function (buffer) {
          return import('docx-preview').then(function (mod) {
            if (containerRef.current) {
              return mod.renderAsync(buffer, containerRef.current, null, {
                className: 'docx-document',
                inWrapper: true,
                ignoreWidth: false,
                ignoreHeight: false,
              })
            }
          })
        })
        .then(function () {
          setLoading(false)
        })
        .catch(function (err) {
          setError(err.message || 'Could not render DOCX')
          setLoading(false)
        })
    } else {
      setLoading(false)
    }

    return function () {
      if (prevPdfUrl.current) {
        URL.revokeObjectURL(prevPdfUrl.current)
        prevPdfUrl.current = null
      }
    }
  }, [docId, filename, isTxt, isDocx, isPdf, fileUrl])

  const downloadLinkStyle = "bg-transparent text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-[#2a2a2a] py-1.5 px-3 rounded-lg font-semibold text-xs transition-all hover:bg-gray-100 dark:hover:bg-neutral-800 flex items-center gap-1.5 shrink-0"

  const header = (
    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-[#1f1f1f] shrink-0">
      <div className="flex items-center gap-2 min-w-0">
        <FileText size={14} className="text-orange-500 shrink-0" />
        <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 truncate">{filename}</span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {isTxt && (
          <button
            onClick={() => setFormatted(!formatted)}
            className="p-1.5 rounded-lg bg-gray-100 dark:bg-neutral-800 text-gray-500 hover:text-orange-500 transition-colors"
            title={formatted ? 'Show raw' : 'Show formatted'}
          >
            {formatted ? <Code size={14} /> : <Type size={14} />}
          </button>
        )}
        <a href={downloadUrl} target="_blank" rel="noreferrer" className={downloadLinkStyle}>
          <Download size={12} />
          {' '}Download
        </a>
      </div>
    </div>
  )

  if (isPdf) {
    return (
      <div className="flex flex-col h-full bg-white dark:bg-[#111111] rounded-2xl border border-gray-200 dark:border-[#1f1f1f] overflow-hidden">
        {header}
        <div className="flex-1 overflow-hidden relative">
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white dark:bg-[#111111]">
              <Loader2 size={24} className="animate-spin text-orange-500" />
            </div>
          )}
          {error && (
            <div className="text-center py-8">
              <p className="text-red-400 text-sm mb-3">{error}</p>
              <a href={downloadUrl} target="_blank" rel="noreferrer" className="text-orange-500 text-sm underline">Download file instead</a>
            </div>
          )}
          {!loading && !error && pdfUrl && (
            <iframe src={pdfUrl} title={filename} width="100%" height="100%" style={{ border: 'none' }} />
          )}
        </div>
      </div>
    )
  }

  if (isDocx) {
    return (
      <div className="flex flex-col h-full bg-white dark:bg-[#111111] rounded-2xl border border-gray-200 dark:border-[#1f1f1f] overflow-hidden">
        {header}
        <div className="flex-1 overflow-y-auto p-4 relative">
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white dark:bg-[#111111]">
              <Loader2 size={24} className="animate-spin text-orange-500" />
            </div>
          )}
          {error && (
            <div className="text-center py-8">
              <p className="text-red-400 text-sm mb-3">{error}</p>
              <a href={downloadUrl} target="_blank" rel="noreferrer" className="text-orange-500 text-sm underline">Download file instead</a>
            </div>
          )}
          <div ref={containerRef} className={(loading || error ? 'opacity-0' : 'opacity-100') + ' transition-opacity'} />
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full bg-white dark:bg-[#0d0d0d] rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
      {header}
      <div className="flex-1 overflow-y-auto p-6 md:p-10">
        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 size={24} className="animate-spin text-orange-500" />
          </div>
        )}
        {error && (
          <div className="text-center py-8">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}
        {!loading && !error && (
          formatted ? (
            <div className="max-w-3xl mx-auto font-serif">
              <FormattedText text={text} />
            </div>
          ) : (
            <pre className="text-xs font-mono text-gray-800 dark:text-gray-300 leading-relaxed whitespace-pre-wrap break-words bg-transparent m-0">
              {text || 'Empty file'}
            </pre>
          )
        )}
      </div>
    </div>
  )
}