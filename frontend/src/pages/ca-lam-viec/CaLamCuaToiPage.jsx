import { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";
import "../../styles/CaLamCuaToiPage.css";


function CaLamCuaToiPage() {


    const [ds, setDs] = useState([]);



    const currentUser =
        JSON.parse(
            localStorage.getItem("currentUser")
        );


    const maNguoiDung =
        currentUser?.maNguoiDung ??
        currentUser?.MaNguoiDung;



    const loadData = async () => {


        try {


            const res =
                await axiosClient.get("/PhanCongCa");


            const data =
                res.data.filter(x =>
                    x.maNguoiDung == maNguoiDung
                );


            setDs(data);



        }
        catch (err) {

            console.log(err);

        }


    };




    useEffect(() => {


        loadData();


    }, []);






    return (


        <div className="ca-toi-page">


            <h2>
                🕒 Ca làm của tôi
            </h2>



            <table className="ca-toi-table">


                <thead>

                    <tr>

                        <th>
                            Ngày
                        </th>


                        <th>
                            Ca
                        </th>


                        <th>
                            Giờ bắt đầu
                        </th>


                        <th>
                            Giờ kết thúc
                        </th>


                        <th>
                            Trạng thái
                        </th>


                        <th>
                            Ghi chú
                        </th>


                    </tr>


                </thead>



                <tbody>


                    {


                        ds.length === 0 ?

                            (

                                <tr>

                                    <td colSpan="6">

                                        Chưa có ca làm

                                    </td>


                                </tr>


                            )

                            :


                            ds.map(x => (


                                <tr key={x.maPhanCong}>


                                    <td>

                                        {
                                            new Date(
                                                x.ngayLam
                                            )
                                                .toLocaleDateString("vi-VN")
                                        }

                                    </td>



                                    <td>

                                        {x.tenCa}

                                    </td>




                                    <td>

                                        {
                                            x.gioBatDau ??
                                            "--"
                                        }

                                    </td>


                                    <td>

                                        {
                                            x.gioKetThuc ??
                                            "--"
                                        }

                                    </td>



                                    <td>

                                        <span className="trangthai">

                                            {x.trangThai}

                                        </span>

                                    </td>




                                    <td>

                                        {x.ghiChu || "-"}

                                    </td>


                                </tr>


                            ))


                    }


                </tbody>


            </table>



        </div>


    )

}


export default CaLamCuaToiPage;