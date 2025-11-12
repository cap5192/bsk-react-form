import { useState } from 'react'
import { supabase } from './supabaseClient'

function UploadForm() {
  const [file, setFile] = useState(null)
  const [fileName, setFileName] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState(null)
  const [uploadedFiles, setUploadedFiles] = useState([])

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0]
    if (selectedFile) {
      setFile(selectedFile)
      setFileName(selectedFile.name)
      setUploadStatus(null)
    }
  }

  const handleUpload = async (event) => {
    event.preventDefault()

    if (!file) {
      setUploadStatus({ type: 'error', message: 'Please select a file first' })
      return
    }

    setUploading(true)
    setUploadStatus(null)

    try {
      // Upload file to Supabase Storage
      const fileExt = file.name.split('.').pop()
      const fileName = `${Math.random()}.${fileExt}`
      const filePath = `uploads/${fileName}`

      // Upload to storage bucket (you'll need to create a bucket named 'uploads' in Supabase)
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('uploads')
        .upload(filePath, file)

      if (uploadError) {
        throw uploadError
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('uploads')
        .getPublicUrl(filePath)

      // Insert record into lesson table
      const { data: lessonData, error: lessonError } = await supabase
        .from('lesson')
        .insert([
          {
            file_name: file.name,
            file_path: filePath,
            file_url: publicUrl,
            file_size: file.size,
            file_type: file.type,
            uploaded_at: new Date().toISOString()
          }
        ])
        .select()

      if (lessonError) {
        throw lessonError
      }

      setUploadStatus({
        type: 'success',
        message: `File "${file.name}" uploaded successfully!`
      })

      // Reset form
      setFile(null)
      setFileName('')
      event.target.reset()

      // Fetch updated list
      fetchUploadedFiles()

    } catch (error) {
      console.error('Error uploading file:', error)
      setUploadStatus({
        type: 'error',
        message: `Upload failed: ${error.message}`
      })
    } finally {
      setUploading(false)
    }
  }

  const fetchUploadedFiles = async () => {
    try {
      const { data, error } = await supabase
        .from('lesson')
        .select('*')
        .order('uploaded_at', { ascending: false })
        .limit(10)

      if (error) throw error
      setUploadedFiles(data || [])
    } catch (error) {
      console.error('Error fetching files:', error)
    }
  }

  // Fetch files on component mount
  useState(() => {
    fetchUploadedFiles()
  }, [])

  return (
    <div className="upload-container">
      <h1>File Upload to Supabase</h1>

      <form onSubmit={handleUpload} className="upload-form">
        <div className="file-input-wrapper">
          <input
            type="file"
            id="file-input"
            onChange={handleFileChange}
            disabled={uploading}
            className="file-input"
          />
          <label htmlFor="file-input" className="file-label">
            {fileName || 'Choose a file...'}
          </label>
        </div>

        <button
          type="submit"
          disabled={uploading || !file}
          className="upload-button"
        >
          {uploading ? 'Uploading...' : 'Upload File'}
        </button>
      </form>

      {uploadStatus && (
        <div className={`status-message ${uploadStatus.type}`}>
          {uploadStatus.message}
        </div>
      )}

      {uploadedFiles.length > 0 && (
        <div className="uploaded-files">
          <h2>Recently Uploaded Files</h2>
          <ul>
            {uploadedFiles.map((file) => (
              <li key={file.id}>
                <span className="file-name">{file.file_name}</span>
                <span className="file-size">
                  {(file.file_size / 1024).toFixed(2)} KB
                </span>
                <span className="file-date">
                  {new Date(file.uploaded_at).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export default UploadForm
