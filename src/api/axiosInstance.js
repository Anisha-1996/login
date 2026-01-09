import { base_url } from "./api_url";
import axios from 'axios'

const axiosInstance = axios.create({
    baseURL: base_url,
    timeout: 10000
})

// Request interceptor
axiosInstance.interceptors.request.use(
    async function (config) {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token')
        if (token) {
            config.headers['x-access-token'] = token
            config.headers['Authorization'] = `Bearer ${token}`
        }
        return config
    },
    function (err) {
        console.error('Request error:', err)
        return Promise.reject(err)
    }
)

// Response interceptor
axiosInstance.interceptors.response.use(
    function (response) {
        return response
    },
    function (error) {
        if (error.response?.status === 401) {
            console.log('Unauthorized, clearing tokens')
            localStorage.removeItem('token')
            sessionStorage.removeItem('token')
            window.location.href = '/login'
        }
        return Promise.reject(error)
    }
)

export const fetchProfilePic = (media) => {
    return base_url+'uploads/user/profile_pic'+media
}

export const fetchProducts = (media) => {
    return base_
}

export { axiosInstance }