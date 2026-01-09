import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { axiosInstance } from '../api/axiosInstance'
import { authEnd } from '../api/api_url'

const Login = () => {
  const [inputState, setInput] = useState({
    email: '',
    password: ''
  })

  const [errorMsg, setErr] = useState({
    email: '',
    password: ''
  })

  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const navigate = useNavigate()

  const handleChange = (e) => {
    const { name, value } = e.target

    setInput({ ...inputState, [name]: value })

    let err = { ...errorMsg }

    switch (name) {
      case 'email':
        err.email =
          value.length < 8 ? 'Minimum 8 characters required' : ''
        break

      case 'password':
        err.password =
          value.length < 6 ? 'Minimum 6 characters required' : ''
        break

      default:
        break
    }

    setErr(err)
  }

  const submitHandler = (e) => {
    e.preventDefault()
    console.log('Login Data:', inputState)

    axiosInstance.post(authEnd.login, inputState)
      .then((res) => {
        console.log('Login response', res)
        const token = res.data?.token || res.data?.data?.token || ''
        if (token) {
          localStorage.setItem('token', token)
          setToken(token)
          alert(res.data.message || 'Login successful')
          navigate('/profile')
        } else {
          console.log(res.data.message)
          alert((res.data && res.data.message) ? res.data.message + '\n\nTry Again' : 'Login failed. Try again.')
          const frm = document.getElementById('loginForm')
          if (frm) frm.reset()
        }
      })
      .catch((err) => {
        console.error('Login error', err)
        alert('Login request failed')
      })
  }

  return (
    <div className="container vh-100 d-flex justify-content-center align-items-center">
      <div className="card p-4 shadow" style={{ width: '350px' }}>
        <h3 className="text-center mb-3">Login</h3>

        <form id="loginForm" onSubmit={submitHandler}>
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              type="email"
              name="email"
              className="form-control"
              value={inputState.email}
              autoComplete="email"
              onChange={handleChange}
            />
            {errorMsg.email && (
              <small className="text-danger">{errorMsg.email}</small>
            )}
          </div>

          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="password"
              className="form-control"
              value={inputState.password}
              autoComplete="current-password"
              onChange={handleChange}
            />
            {errorMsg.password && (
              <small className="text-danger">{errorMsg.password}</small>
            )}
          </div>

          <input
            type="submit"
            value="login"
            className="btn btn-success w-100"
          />
        </form>


        <p className="text-center mt-3">
          Don’t have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  )
}

export default Login
