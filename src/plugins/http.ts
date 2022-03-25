import axios from "axios";

export const http = axios.create({
  baseURL: `${process.env.VUE_APP_BASE_API_URL}/`,
});
