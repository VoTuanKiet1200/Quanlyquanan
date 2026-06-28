import axiosClient from "./axiosClient";

export const layBanAnPhanTrang = async ({ pageNumber = 1, pageSize = 10, keyword = "" }) => {
    const response = await axiosClient.get("/BanAn/phan-trang", {
        params: {
            pageNumber,
            pageSize,
            keyword,
        },
    });

    return response.data;
};