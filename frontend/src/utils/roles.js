export const ROLES = {
    ADMIN: "1",
    QUAN_LY: "2",
    KHACH_HANG: "3",
    ORDER: "4",
    BEP: "5",
    THU_NGAN: "6",
    PHUC_VU: "7",
    GIAO_HANG: "8"
};

export const getRoleName = (roleId) => {
    const role = String(roleId);
    const names = {
        [ROLES.ADMIN]: "Quản trị hệ thống",
        [ROLES.QUAN_LY]: "Quản lý",
        [ROLES.KHACH_HANG]: "Khách hàng",
        [ROLES.ORDER]: "Nhân viên order",
        [ROLES.BEP]: "Nhân viên bếp",
        [ROLES.THU_NGAN]: "Thu ngân",
        [ROLES.PHUC_VU]: "Nhân viên phục vụ",
        [ROLES.GIAO_HANG]: "Nhân viên giao hàng",
    };
    return names[role] || "Người dùng";
};