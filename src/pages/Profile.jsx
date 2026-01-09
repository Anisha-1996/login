import React, { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { axiosInstance, fetchProfilePic } from '../api/axiosInstance'
import { authEnd } from '../api/api_url'

const Profile = () => {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
 

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token') || sessionStorage.getItem('token')
    if (!token) {
      navigate('/login')
      return
    }

    // Check if profile was passed from login
    const passedProfile = location.state?.profile
    if (passedProfile) {
      console.log('Profile from location state:', passedProfile)
      setProfile(passedProfile)
      setLoading(false)
      return
    }

    // Fetch profile from API
    setLoading(true)
    axiosInstance
      .get(authEnd.profile)
      .then((res) => {
        console.log('Profile fetch response:', res.data)

        if (res?.data?.status === 200 || res?.data?.success) {
          setProfile({ ...res.data.data, profile_pic: fetchProfilePic(res.data.data.profile_pic) })
        } else {
          setError(res?.data?.message || 'Failed to fetch profile')
        }
      })
      .catch((err) => {
        console.error('Profile fetch error:', err.response?.data || err)

        // If unauthorized, redirect to login
        if (err?.response?.status === 401) {
          localStorage.removeItem('token')
          sessionStorage.removeItem('token')
          alert('Session expired. Please login again.')
          navigate('/login')
          return
        }

        setError(err.response?.data?.message || 'Failed to fetch profile')
      })
      .finally(() => setLoading(false))
  }, [location.state, navigate])

  const handleLogout = () => {
    localStorage.removeItem('token')
    sessionStorage.removeItem('token')
    alert('Logged out successfully')
    navigate('/login')
  }

  return (
    <div className="container vh-95 d-flex justify-content-center align-items-center">
      <div className="card p-4 shadow text-center" style={{ width: '400px' }}>
        <h3 className="mb-3">Profile</h3>

        {loading && (
          <div className="text-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3">Loading profile...</p>
          </div>
        )}

        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        {profile && !loading && (
          <>
            <div className="mb-4">
              {profile.profile_pic && (
                <img
                  src={profile.profile_pic}
                  alt={profile.profile_pic}
                  className="rounded-circle mb-3"
                  style={{ width: '100px', height: '100px', objectFit: 'cover' }}
                />
              )}
            </div>

            <div className="text-start">
              <p>
                <strong>Name:</strong> {profile.first_name || profile.name || 'N/A'} {profile.last_name || ''}
              </p>
              <p>
                <strong>Email:</strong> {profile.email || profile.user_email || 'N/A'}
              </p>
              <p>
                <strong>User ID:</strong> {profile.id || profile._id || 'N/A'}
              </p>
              <p>
                <strong>Account Created:</strong> {profile.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'N/A'}
              </p>
            </div>

            <button onClick={handleLogout} className="btn btn-danger mt-3 w-100">
              Logout
            </button>
          </>
        )}

        {!profile && !loading && !error && (
          <div className="alert alert-warning" role="alert">
            No profile data found.
          </div>
        )}
      </div>
    </div>
  )
}

export default Profile