import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'

function LessonForm() {
  // Form state
  const [formData, setFormData] = useState({
    title: '',
    curriculum_group_id: '',
    subject: '',
    target_audience: '',
    level: '',
    learning_objectives: '',
    materials: '',
    teaching_activities: '',
    application: '',
    assessment: '',
    refs: ''
  })

  // File upload state
  const [files, setFiles] = useState([])

  // UI state
  const [curriculumGroups, setCurriculumGroups] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState(null)
  const [recentLessons, setRecentLessons] = useState([])

  // Fetch curriculum groups on mount
  useEffect(() => {
    fetchCurriculumGroups()
    fetchRecentLessons()
  }, [])

  const fetchCurriculumGroups = async () => {
    try {
      const { data, error } = await supabase
        .from('curriculum_groups')
        .select('id, name')
        .order('name')

      if (error) throw error
      setCurriculumGroups(data || [])
    } catch (error) {
      console.error('Error fetching curriculum groups:', error)
    }
  }

  const fetchRecentLessons = async () => {
    try {
      const { data, error } = await supabase
        .from('lessons')
        .select('id, title, subject, upload_time')
        .order('upload_time', { ascending: false })
        .limit(5)

      if (error) throw error
      setRecentLessons(data || [])
    } catch (error) {
      console.error('Error fetching recent lessons:', error)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files))
  }

  const parseJsonField = (text) => {
    if (!text.trim()) return null

    // Split by newlines and filter empty lines
    const lines = text.split('\n').filter(line => line.trim())
    return lines.length > 0 ? lines : null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validate required fields
    if (!formData.title) {
      setStatus({ type: 'error', message: 'Title is required' })
      return
    }

    setSubmitting(true)
    setStatus(null)

    try {
      // Prepare lesson data
      const lessonData = {
        title: formData.title,
        curriculum_group_id: formData.curriculum_group_id || null,
        subject: formData.subject || null,
        target_audience: formData.target_audience || null,
        level: formData.level || null,
        learning_objectives: parseJsonField(formData.learning_objectives),
        materials: parseJsonField(formData.materials),
        teaching_activities: parseJsonField(formData.teaching_activities),
        application: formData.application || null,
        assessment: formData.assessment || null,
        refs: formData.refs || null,
        upload_time: new Date().toISOString()
      }

      // Insert lesson
      const { data: lessonResult, error: lessonError } = await supabase
        .from('lessons')
        .insert([lessonData])
        .select()

      if (lessonError) throw lessonError

      const lessonId = lessonResult[0].id

      // Upload files if any
      if (files.length > 0) {
        for (const file of files) {
          try {
            // Upload to storage
            const fileExt = file.name.split('.').pop()
            const fileName = `${Date.now()}-${Math.random()}.${fileExt}`
            const filePath = `lesson-files/${fileName}`

            const { error: uploadError } = await supabase.storage
              .from('lesson-files')
              .upload(filePath, file)

            if (uploadError) {
              console.error('Error uploading file:', uploadError)
              continue
            }

            // Get public URL
            const { data: { publicUrl } } = supabase.storage
              .from('lesson-files')
              .getPublicUrl(filePath)

            // Insert file record
            await supabase
              .from('lesson_files')
              .insert([{
                lesson_id: lessonId,
                file_url: publicUrl,
                file_type: file.type,
                uploaded_at: new Date().toISOString()
              }])

          } catch (fileError) {
            console.error('Error processing file:', fileError)
          }
        }
      }

      setStatus({
        type: 'success',
        message: `Lesson "${formData.title}" created successfully!`
      })

      // Reset form
      setFormData({
        title: '',
        curriculum_group_id: '',
        subject: '',
        target_audience: '',
        level: '',
        learning_objectives: '',
        materials: '',
        teaching_activities: '',
        application: '',
        assessment: '',
        refs: ''
      })
      setFiles([])
      e.target.reset()

      // Refresh recent lessons
      fetchRecentLessons()

    } catch (error) {
      console.error('Error creating lesson:', error)
      setStatus({
        type: 'error',
        message: `Failed to create lesson: ${error.message}`
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="lesson-form-container">
      <h1>Create New Lesson</h1>

      <form onSubmit={handleSubmit} className="lesson-form">
        {/* Basic Information */}
        <div className="form-section">
          <h2>Basic Information</h2>

          <div className="form-group">
            <label htmlFor="title">
              Title <span className="required">*</span>
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="Enter lesson title"
              required
              disabled={submitting}
            />
          </div>

          <div className="form-group">
            <label htmlFor="curriculum_group_id">Curriculum Group</label>
            <select
              id="curriculum_group_id"
              name="curriculum_group_id"
              value={formData.curriculum_group_id}
              onChange={handleInputChange}
              disabled={submitting}
            >
              <option value="">Select a curriculum group...</option>
              {curriculumGroups.map(group => (
                <option key={group.id} value={group.id}>
                  {group.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="subject">Subject</label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleInputChange}
                placeholder="e.g., Mathematics, Science"
                disabled={submitting}
              />
            </div>

            <div className="form-group">
              <label htmlFor="level">Level</label>
              <input
                type="text"
                id="level"
                name="level"
                value={formData.level}
                onChange={handleInputChange}
                placeholder="e.g., Beginner, Intermediate"
                disabled={submitting}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="target_audience">Target Audience</label>
            <input
              type="text"
              id="target_audience"
              name="target_audience"
              value={formData.target_audience}
              onChange={handleInputChange}
              placeholder="e.g., Grade 5 students"
              disabled={submitting}
            />
          </div>
        </div>

        {/* Learning Content */}
        <div className="form-section">
          <h2>Learning Content</h2>

          <div className="form-group">
            <label htmlFor="learning_objectives">
              Learning Objectives
              <span className="hint">One objective per line</span>
            </label>
            <textarea
              id="learning_objectives"
              name="learning_objectives"
              value={formData.learning_objectives}
              onChange={handleInputChange}
              placeholder="Students will be able to...&#10;Understand key concepts...&#10;Apply learned skills..."
              rows="4"
              disabled={submitting}
            />
          </div>

          <div className="form-group">
            <label htmlFor="materials">
              Materials Needed
              <span className="hint">One item per line</span>
            </label>
            <textarea
              id="materials"
              name="materials"
              value={formData.materials}
              onChange={handleInputChange}
              placeholder="Textbook pages 10-15&#10;Whiteboard and markers&#10;Handout worksheets"
              rows="4"
              disabled={submitting}
            />
          </div>

          <div className="form-group">
            <label htmlFor="teaching_activities">
              Teaching Activities
              <span className="hint">One activity per line</span>
            </label>
            <textarea
              id="teaching_activities"
              name="teaching_activities"
              value={formData.teaching_activities}
              onChange={handleInputChange}
              placeholder="Introduction and warm-up (10 min)&#10;Group discussion (15 min)&#10;Hands-on practice (20 min)"
              rows="5"
              disabled={submitting}
            />
          </div>
        </div>

        {/* Assessment & Application */}
        <div className="form-section">
          <h2>Assessment & Application</h2>

          <div className="form-group">
            <label htmlFor="application">Application</label>
            <textarea
              id="application"
              name="application"
              value={formData.application}
              onChange={handleInputChange}
              placeholder="Describe how students will apply what they've learned..."
              rows="3"
              disabled={submitting}
            />
          </div>

          <div className="form-group">
            <label htmlFor="assessment">Assessment</label>
            <textarea
              id="assessment"
              name="assessment"
              value={formData.assessment}
              onChange={handleInputChange}
              placeholder="Describe how student learning will be assessed..."
              rows="3"
              disabled={submitting}
            />
          </div>

          <div className="form-group">
            <label htmlFor="refs">References</label>
            <textarea
              id="refs"
              name="refs"
              value={formData.refs}
              onChange={handleInputChange}
              placeholder="List any references, resources, or citations..."
              rows="3"
              disabled={submitting}
            />
          </div>
        </div>

        {/* File Upload */}
        <div className="form-section">
          <h2>Attachments (Optional)</h2>

          <div className="form-group">
            <label htmlFor="files">Upload Files</label>
            <input
              type="file"
              id="files"
              multiple
              onChange={handleFileChange}
              disabled={submitting}
              className="file-input-native"
            />
            {files.length > 0 && (
              <div className="file-list">
                <p>Selected files:</p>
                <ul>
                  {files.map((file, index) => (
                    <li key={index}>{file.name} ({(file.size / 1024).toFixed(2)} KB)</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting}
          className="submit-button"
        >
          {submitting ? 'Creating Lesson...' : 'Create Lesson'}
        </button>
      </form>

      {/* Status Message */}
      {status && (
        <div className={`status-message ${status.type}`}>
          {status.message}
        </div>
      )}

      {/* Recent Lessons */}
      {recentLessons.length > 0 && (
        <div className="recent-lessons">
          <h2>Recently Created Lessons</h2>
          <ul>
            {recentLessons.map(lesson => (
              <li key={lesson.id}>
                <span className="lesson-title">{lesson.title}</span>
                {lesson.subject && <span className="lesson-subject">{lesson.subject}</span>}
                <span className="lesson-date">
                  {new Date(lesson.upload_time).toLocaleDateString()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export default LessonForm
