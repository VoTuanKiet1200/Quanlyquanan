import { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";
import "../../styles/ChamCongPage.css";


function ChamCongPage() {


    const [ds, setDs] = useState([]);



    const load = async () => {

        const res =
            await axiosClient.get("/ChamCong");


        setDs(res.data);

    }


    useEffect(() => {

        load();

    }, []);





    const vao = async (id) => {


        await axiosClient.put(
            `/ChamCong/vao/${id}`
        );


        load();

    }





    const ra = async (id) => {


        await axiosClient.put(
            `/ChamCong/ra/${id}`
        );


        load();

    }





    return (

        <div className="chamcong-page">


            <h2>
                🕒 Chấm công nhân viên
            </h2>



            <table>


                <thead>

                    <tr>

                        <th>
                            Nhân viên
                        </th>

                        <th>
                            Ca
                        </th>

                        <th>
                            Ngày
                        </th>


                        <th>
                            Giờ vào
                        </th>


                        <th>
                            Giờ ra
                        </th>


                        <th>
                            Trạng thái
                        </th>


                        <th>
                        </th>


                    </tr>

                </thead>




                <tbody>


                    {
                        ds.map(x => (


                            <tr key={x.maChamCong}>


                                <td>
                                    {x.tenNhanVien}
                                </td>


                                <td>
                                    {x.tenCa}
                                </td>



                                <td>

                                    {
                                        new Date(x.ngayLam)
                                            .toLocaleDateString("vi-VN")

                                    }

                                </td>



                                <td>

                                    {
                                        x.gioVao
                                            ?
                                            new Date(x.gioVao)
                                                .toLocaleTimeString()
                                            :
                                            "-"

                                    }

                                </td>



                                <td>

                                    {
                                        x.gioRa
                                            ?
                                            new Date(x.gioRa)
                                                .toLocaleTimeString()
                                            :
                                            "-"

                                    }

                                </td>



                                <td>
                                    {x.trangThai}
                                </td>




                                <td>


                                    {
                                        !x.gioVao &&

                                        <button
                                            onClick={() => vao(x.maChamCong)}
                                        >
                                            Vào ca
                                        </button>

                                    }



                                    {
                                        x.gioVao && !x.gioRa &&

                                        <button
                                            onClick={() => ra(x.maChamCong)}
                                        >
                                            Ra ca
                                        </button>

                                    }



                                </td>



                            </tr>


                        ))

                    }


                </tbody>


            </table>



        </div>

    )

}


export default ChamCongPage;