function Pagination({
    pageNumber,
    pageSize,
    tongSoTrang,
    setPageNumber,
    setPageSize,
    taoDanhSachTrang,
    anChonSoDong = false,
}) {
    const handleChuyenTrang = (trang) => {
        if (trang < 1 || trang > tongSoTrang) return;
        setPageNumber(trang);
    };

    return (
        <div className="pagination-wrap">
            {!anChonSoDong && (
                <div className="page-size-wrap">
                    <label>Hiển thị</label>
                    <select
                        value={pageSize}
                        onChange={(e) => {
                            setPageSize(Number(e.target.value));
                            setPageNumber(1);
                        }}
                        className="page-size-select"
                    >
                        <option value={6}>6</option>
                        <option value={9}>9</option>
                        <option value={12}>12</option>
                        <option value={18}>18</option>
                    </select>
                    <span>dòng / trang</span>
                </div>
            )}

            <div className="pagination">
                <button
                    type="button"
                    className="page-btn"
                    onClick={() => handleChuyenTrang(pageNumber - 1)}
                    disabled={pageNumber === 1}
                >
                    Trước
                </button>

                {taoDanhSachTrang().map((trang) => (
                    <button
                        type="button"
                        key={trang}
                        className={`page-btn ${pageNumber === trang ? "active" : ""}`}
                        onClick={() => handleChuyenTrang(trang)}
                    >
                        {trang}
                    </button>
                ))}

                <button
                    type="button"
                    className="page-btn"
                    onClick={() => handleChuyenTrang(pageNumber + 1)}
                    disabled={pageNumber === tongSoTrang}
                >
                    Sau
                </button>
            </div>
        </div>
    );
}

export default Pagination;