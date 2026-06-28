import axiosClient from "./axiosClient";

export const dangKyTaiKhoan = async (data) => {
    const response = await axiosClient.post("/Auth/dang-ky", data);
    return response.data;
};

export const dangNhapTaiKhoan = async (data) => {
    const response = await axiosClient.post("/Auth/dang-nhap", data);
    return response.data;
};