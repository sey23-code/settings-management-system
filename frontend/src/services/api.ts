import axios from 'axios'

export const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:9000'

//POST /settings/
export const createSetting = async (data: any) => {
    const response = await axios.post(`${API_URL}/settings`, data);
    return response.data
}

//GET /settings/
export const getAllSettings = async (limit: number = 10, offset: number = 0) => {
    const response = await axios.get(`${API_URL}/settings?limit=${limit}&offset=${offset}`);
    return response.data
}

//GET /settings/:id
export const getSettingById = async (id: string) => {
    const response = await axios.get(`${API_URL}/settings/${id}`);
    return response.data
}

//PUT /settings/:id
export const updateSettingById = async (id: string, updatedData: any) => {
    const response = await axios.put(`${API_URL}/settings/${id}`, updatedData);
    return response.data
}

//DELETE /settings/:id
export const deleteSettingById = async (id: string) => {
    const response = await axios.delete(`${API_URL}/settings/${id}`)
    return response.data
}