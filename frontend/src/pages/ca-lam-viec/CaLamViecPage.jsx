import { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";
import "../../styles/CaLamViecPage.css";


function CaLamViecPage() {


    const [dsCa, setDsCa] = useState([]);

    const [editId, setEditId] = useState(null);


    const [form, setForm] = useState({
        tenCa: "",
        gioBatDau: "",
        gioKetThuc: "",
        ghiChu: "",
        trangThai: true
    });



    const loadCa = async () => {

        try {

            const res = await axiosClient.get("/CaLamViec");

            setDsCa(res.data);

        } catch (err) {

            console.log(err);

        }

    };



    useEffect(() => {

        loadCa();

    }, []);





    const handleChange = (e) => {

        const { name, value } = e.target;


        setForm(prev => ({
            ...prev,
            [name]: value
        }));

    };







    const formatTimeSend = (time) => {

        if (!time)
            return null;


        // nếu đã có :00 rồi
        if (time.length === 8)
            return time;


        return time + ":00";

    };







    const saveCa = async () => {


        if (
            !form.tenCa.trim() ||
            !form.gioBatDau ||
            !form.gioKetThuc
        ) {

            alert("Vui lòng nhập đầy đủ");

            return;

        }
        if (form.gioBatDau >= form.gioKetThuc) {

            alert("Giờ bắt đầu phải nhỏ hơn giờ kết thúc");

            return;

        }



        const data = {


            tenCa: form.tenCa.trim(),


            gioBatDau:
                formatTimeSend(form.gioBatDau),


            gioKetThuc:
                formatTimeSend(form.gioKetThuc),



            ghiChu:
                form.ghiChu || null,



            trangThai: true


        };



        console.log("Gửi API:", data);



        try {



            if (editId) {


                await axiosClient.put(
                    `/CaLamViec/${editId}`,
                    data
                );


            }
            else {


                await axiosClient.post(
                    "/CaLamViec",
                    data
                );


            }



            alert(
                editId
                    ? "Cập nhật thành công"
                    : "Thêm ca thành công"
            );



            setForm({

                tenCa: "",
                gioBatDau: "",
                gioKetThuc: "",
                ghiChu: "",
                trangThai: true

            });



            setEditId(null);


            loadCa();



        }
        catch (err) {


            console.log(
                err.response?.data || err
            );


            alert("Có lỗi xảy ra");

        }


    };







    const suaCa = (ca) => {


        setEditId(ca.maCa);



        setForm({

            tenCa: ca.tenCa,


            gioBatDau:
                ca.gioBatDau
                    ? ca.gioBatDau.substring(0, 5)
                    : "",



            gioKetThuc:
                ca.gioKetThuc
                    ? ca.gioKetThuc.substring(0, 5)
                    : "",



            ghiChu:
                ca.ghiChu || "",



            trangThai:
                ca.trangThai


        });


    };







    const xoaCa = async (id) => {


        if (!window.confirm("Khóa ca này?"))
            return;



        try {

            await axiosClient.delete(
                `/CaLamViec/${id}`
            );


            loadCa();


        }
        catch (err) {

            console.log(err);

        }


    };








    return (

        <div className="ca-page">


            <h2>
                <i className="bi bi-clock-fill"></i>
                Quản lý ca làm việc
            </h2>



            <div className="ca-layout">



                <div className="ca-form">


                    <h3>

                        {
                            editId
                                ?
                                "Cập nhật ca"
                                :
                                "Thêm ca mới"
                        }

                    </h3>





                    <input

                        type="text"

                        name="tenCa"

                        value={form.tenCa}

                        placeholder="Tên ca"

                        onChange={handleChange}

                    />







                    <div className="time-row">


                        <input
                            type="text"
                            name="gioBatDau"
                            value={form.gioBatDau}
                            placeholder="08:30"
                            onChange={handleChange}
                        />




                        <input
                            type="text"
                            name="gioKetThuc"
                            value={form.gioKetThuc}
                            placeholder="17:30"
                            onChange={handleChange}
                        />


                    </div>








                    <textarea

                        name="ghiChu"

                        value={form.ghiChu}

                        placeholder="Ghi chú"

                        onChange={handleChange}

                    />








                    <button onClick={saveCa}>


                        {
                            editId
                                ?
                                "Lưu thay đổi"
                                :
                                "Thêm ca"
                        }


                    </button>



                </div>









                <div className="ca-table">



                    <table>


                        <thead>

                            <tr>

                                <th>Tên ca</th>

                                <th>Thời gian</th>

                                <th>Ghi chú</th>

                                <th>Trạng thái</th>

                                <th></th>


                            </tr>


                        </thead>





                        <tbody>



                            {
                                dsCa.map(ca => (


                                    <tr key={ca.maCa}>


                                        <td>
                                            {ca.tenCa}
                                        </td>




                                        <td>

                                            {ca.gioBatDau?.substring(0, 5)}

                                            {" - "}

                                            {ca.gioKetThuc?.substring(0, 5)}

                                        </td>




                                        <td>
                                            {ca.ghiChu || "-"}
                                        </td>





                                        <td>

                                            {
                                                ca.trangThai
                                                    ?
                                                    "Đang dùng"
                                                    :
                                                    "Ngưng"
                                            }


                                        </td>





                                        <td>


                                            <button
                                                onClick={() => suaCa(ca)}
                                            >

                                                Sửa

                                            </button>




                                            <button
                                                className={ca.trangThai ? "btn-lock" : "btn-unlock"}
                                                onClick={() => xoaCa(ca.maCa)}
                                            >
                                                {
                                                    ca.trangThai
                                                        ? "Khóa"
                                                        : "Mở khóa"
                                                }
                                            </button>


                                        </td>




                                    </tr>


                                ))

                            }



                        </tbody>



                    </table>




                </div>





            </div>


        </div>


    )


}


export default CaLamViecPage;