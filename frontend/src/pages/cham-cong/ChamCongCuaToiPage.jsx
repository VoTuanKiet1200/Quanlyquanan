import { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";
import "../../styles/ChamCongCuaToiPage.css";


function ChamCongCuaToiPage() {


    const [ds, setDs] = useState([]);


    const user = JSON.parse(
        localStorage.getItem("currentUser")
    );



    const loadData = async () => {

        try {


            const res = await axiosClient.get(
                `/ChamCong/toi/${user.maNguoiDung}`
            );


            setDs(res.data);


        }
        catch (err) {

            console.log(err);

        }

    };





    useEffect(() => {

        loadData();

    }, []);





    const chamVao = async (id) => {


        await axiosClient.put(
            `/ChamCong/vao/${id}`
        );


        loadData();

    }





    const chamRa = async (id) => {


        await axiosClient.put(
            `/ChamCong/ra/${id}`
        );


        loadData();

    }





    return (

        <div className="chamcong-toi-page">


            <h2>
                👤 Chấm công của tôi
            </h2>



            <table>


                <thead>

                    <tr>

                        <th>Ngày</th>

                        <th>Ca</th>

                        <th>Giờ vào</th>

                        <th>Giờ ra</th>

                        <th>Trạng thái</th>

                        <th></th>

                    </tr>


                </thead>




                <tbody>


                    {

                        ds.map(x => (


                            <tr key={x.maChamCong}>


                                <td>

                                    {
                                        new Date(x.ngayLam)
                                            .toLocaleDateString("vi-VN")
                                    }

                                </td>



                                <td>

                                    {x.tenCa}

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
                                            onClick={() => chamVao(x.maChamCong)}
                                        >
                                            Chấm vào
                                        </button>

                                    }



                                    {
                                        x.gioVao && !x.gioRa &&

                                        <button
                                            onClick={() => chamRa(x.maChamCong)}
                                        >
                                            Chấm ra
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


export default ChamCongCuaToiPage;