import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { axiosInstance } from '../api/axiosInstance'
import { authEnd } from '../api/api_url'

const validName = /^[A-Z][a-z]{1,19}$/
const validMail = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
const validPwd = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,}$/

const Register = () => {
  const [inputState, setInput] = useState({
    first_name: '',
    last_name: '',
    email: '',
    password: ''
  })
  const [imgState, setImage] = useState([])
  const [errorMsg, setErr] = useState({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    profile_pic: ''
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    const { name, value } = e.target
    setInput({ ...inputState, [name]: value })

    const errors = { ...errorMsg }

    switch (name) {
      case 'first_name':
      case 'last_name':
        errors[name] = !value
          ? 'Required'
          : !validName.test(value)
            ? 'Invalid format (First letter capital, 2-20 letters)'
            : ''
        break
      case 'email':
        errors.email = !value
          ? 'Required'
          : !validMail.test(value)
            ? 'Invalid email format'
            : ''
        break
      case 'password':
        errors.password = !value
          ? 'Required'
          : !validPwd.test(value)
            ? 'Password must contain at least: 6 characters, 1 uppercase, 1 lowercase, 1 number, 1 special character'
            : ''
        break
      default:
        break
    }
    setErr(errors)
  }

  const handleImage = (e) => {
    const files = Array.from(e.target.files)
    setImage(files)

    const errors = { ...errorMsg }
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    const maxSize = 5 * 1024 * 1024 // 5MB

    if (files.length === 0) {
      errors.profile_pic = 'Please upload at least 1 image'
    } else if (files.some((f) => !allowedTypes.includes(f.type))) {
      errors.profile_pic = 'Only jpeg, jpg, png, webp allowed'
    } else if (files.some((f) => f.size > maxSize)) {
      errors.profile_pic = 'File size should be less than 5MB'
    } else {
      errors.profile_pic = ''
    }

    setErr(errors)
  }

  const submitHandler = (e) => {
    e.preventDefault()

    // Validate all fields
    const errors = {}
    Object.keys(inputState).forEach(key => {
      if (!inputState[key]) {
        errors[key] = 'Required'
      }
    })

    if (Object.keys(errors).length > 0) {
      setErr({ ...errorMsg, ...errors })
      alert('Please fill all required fields')
      return
    }

    setLoading(true)

    const formData = new FormData()

    console.log('Input State:', inputState)
    console.log('Images:', imgState)

    Object.keys(inputState).forEach((key) => {
      formData.append(key, inputState[key])
      console.log(`Added to formData: ${key}=${inputState[key]}`)
    })

    // Add image files
    imgState.forEach((file) => {
      formData.append('profile_pic', file)
      console.log(`Added file: ${file.name} (${file.type}, ${file.size} bytes)`)
    })

    console.log('FormData contents:')
    for (let pair of formData.entries()) {
      console.log(`${pair[0]}: ${pair[1]}`)
    }

    axiosInstance.post(authEnd.reg, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
      .then(res => {
        console.log('Registration response:', res.data)
        setSuccess(true)

        const message = res.data?.message || 'Registration successful!'
        alert(message + '\n\nPlease login with your credentials.')

        // Clear form
        setInput({
          first_name: '',
          last_name: '',
          email: '',
          password: ''
        })
        setImage([])

        setTimeout(() => {
          navigate('/login')
        }, 2000)
      })
      .catch(err => {
        console.log('Registration failed:', err.response?.data || err)
        const errorMessage = err.response?.data?.message ||
          err.response?.data?.error ||
          'Registration failed. Please try again.'
        alert(errorMessage)
      })
      .finally(() => {
        setLoading(false)
      })
  }

  return (
    <div className="container vh-100 d-flex justify-content-center align-items-center">
      <div className="card p-4 shadow" style={{ width: '380px' }}>
        <h3 className="text-center mb-3">Register</h3>

        {success && (
          <div className="alert alert-success" role="alert">
            Registration successful! Redirecting to login...
          </div>
        )}

        <form onSubmit={submitHandler} encType="multipart/form-data">
          {['first_name', 'last_name', 'email', 'password'].map((field) => (
            <div className="mb-3" key={field}>
              <label className="form-label">
                {field.replace('_', ' ').toUpperCase()} *
              </label>
              <input
                type={field === 'password' ? 'password' : 'text'}
                name={field}
                className={`form-control ${errorMsg[field] ? 'is-invalid' : ''}`}
                value={inputState[field]}
                onChange={handleChange}
                autoComplete={field === 'password' ? 'new-password' : field === 'email' ? 'email' : undefined}
                disabled={loading}
                placeholder={field === 'email' ? 'example@email.com' : ''}
              />
              {errorMsg[field] && (
                <div className="invalid-feedback">{errorMsg[field]}</div>
              )}
            </div>
          ))}

          <div className="mb-3">
            <label className="form-label">Profile Picture</label>
            <input
              type="file"
              className={`form-control ${errorMsg.profile_pic ? 'is-invalid' : ''}`}
              multiple
              onChange={handleImage}
              accept=".jpg,.jpeg,.png,.webp"
              disabled={loading}
            />
            <small className="text-muted">Allowed: JPG, PNG, WebP (max 5MB)</small>
            {errorMsg.profile_pic && (
              <div className="invalid-feedback">{errorMsg.profile_pic}</div>
            )}
          </div>

          <input
            type="submit"
            value={loading ? "Registering..." : "Register"}
            className="btn btn-success w-100"
            disabled={loading}
          />
        </form>

        <p className="text-center mt-4">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  )
}

export default Register