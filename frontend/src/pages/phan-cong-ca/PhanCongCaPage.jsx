import { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";
import "../../styles/PhanCongCaPage.css";


function PhanCongCaPage() {


    const [ds, setDs] = useState([]);

    const [nhanVien, setNhanVien] = useState([]);

    const [ca, setCa] = useState([]);

    const [tuan, setTuan] = useState([]);

    const [showForm, setShowForm] = useState(false);



    const [form, setForm] = useState({

        maNguoiDung: "",
        maCa: "",
        ngayLam: "",
        ghiChu: ""

    });





    // tạo 7 ngày hiện tại
    const taoTuan = () => {


        let arr = [];


        let today = new Date();


        let thu = today.getDay();


        if (thu === 0)
            thu = 7;



        let monday = new Date(today);


        monday.setDate(
            today.getDate() - thu + 1
        );




        for (let i = 0; i < 7; i++) {


            let d = new Date(monday);


            d.setDate(
                monday.getDate() + i
            );



            arr.push({

                label:
                    d.toLocaleDateString("vi-VN",
                        {
                            weekday: "short",
                            day: "2-digit",
                            month: "2-digit"
                        }),

                value:
                    d.toISOString().split("T")[0]

            });


        }



        return arr;

    }





    const loadData = async () => {


        try {


            const a = await axiosClient.get("/PhanCongCa");


            const b = await axiosClient.get("/PhanCongCa/nhan-vien");


            const c = await axiosClient.get("/CaLamViec");



            setDs(a.data);


            setNhanVien(b.data);



            setCa(
                c.data.filter(x => x.trangThai)
            );



        }
        catch (err) {

            console.log(err);

        }


    }






    useEffect(() => {


        loadData();

        setTuan(
            taoTuan()
        );


    }, []);







    const getNhanVien = (maCa, ngay) => {


        return ds.filter(x => {


            return (

                x.maCa === maCa &&

                x.ngayLam.substring(0, 10) === ngay

            );


        });


    }







    const them = (maCa, ngay) => {


        setForm({

            maNguoiDung: "",
            maCa,
            ngayLam: ngay,
            ghiChu: ""

        });


        setShowForm(true);


    }







    const save = async () => {


        if (!form.maNguoiDung) {

            alert("Chọn nhân viên");

            return;

        }



        await axiosClient.post(
            "/PhanCongCa",
            form
        );



        setShowForm(false);


        loadData();


    }







    const xoa = async (id) => {


        if (confirm("Xóa phân công?")) {


            await axiosClient.delete(
                `/PhanCongCa/${id}`
            );


            loadData();


        }


    }









    return (

        <div className="lich-ca-page">


            <h2>
                📅 Lịch phân công nhân viên
            </h2>




            <table className="lich-ca-table">


                <thead>

                    <tr>


                        <th>Ca</th>


                        {
                            tuan.map(x => (

                                <th key={x.value}>

                                    {x.label}

                                </th>

                            ))

                        }


                    </tr>


                </thead>





                <tbody>


                    {

                        ca.map(c => (


                            <tr key={c.maCa}>


                                <td className="ten-ca">

                                    {c.tenCa}

                                </td>





                                {

                                    tuan.map(x => (


                                        <td key={x.value}>

                                            <div className="o-ca">


                                                <div className="ds-nhanvien">


                                                    {
                                                        getNhanVien(
                                                            c.maCa,
                                                            x.value
                                                        )
                                                            .map(n => (

                                                                <div
                                                                    className="nhanvien"
                                                                    key={n.maPhanCong}
                                                                >

                                                                    <span>
                                                                        {n.tenNhanVien}
                                                                    </span>


                                                                    <button
                                                                        className="btn-xoa-pc"
                                                                        onClick={() =>
                                                                            xoa(n.maPhanCong)
                                                                        }
                                                                    >
                                                                        ×
                                                                    </button>


                                                                </div>


                                                            ))
                                                    }


                                                </div>



                                                <button

                                                    className="btn-them"

                                                    onClick={() =>
                                                        them(
                                                            c.maCa,
                                                            x.value
                                                        )
                                                    }

                                                >

                                                    +

                                                </button>


                                            </div>


                                        </td>

                                    ))


                                }



                            </tr>


                        ))


                    }


                </tbody>



            </table>







            {

                showForm &&


                <div className="popup">


                    <div className="form-box">


                        <h3>
                            Thêm phân công
                        </h3>




                        <select

                            value={form.maNguoiDung}

                            onChange={e =>
                                setForm({

                                    ...form,

                                    maNguoiDung: e.target.value

                                })
                            }

                        >


                            <option value="">
                                Chọn nhân viên
                            </option>



                            {

                                nhanVien.map(n => (


                                    <option

                                        key={n.maNguoiDung}

                                        value={n.maNguoiDung}

                                    >


                                        {n.hoTen} - {n.vaiTro}


                                    </option>


                                ))


                            }



                        </select>






                        <input

                            value={form.ngayLam}

                            readOnly

                        />






                        <textarea

                            placeholder="Ghi chú"

                            onChange={e =>
                                setForm({

                                    ...form,

                                    ghiChu: e.target.value

                                })
                            }


                        />






                        <div className="button-group">
                            <button onClick={save}>Lưu</button>
                            <button onClick={() => setShowForm(false)}>Hủy</button>
                        </div>



                    </div>


                </div>


            }



        </div>


    )


}


export default PhanCongCaPage;