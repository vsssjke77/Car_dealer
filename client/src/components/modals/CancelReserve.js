import React, {useContext} from 'react';
import {Button, Modal} from "react-bootstrap";
import {Context} from "../../index";
import {format} from 'date-fns';
import {observer} from "mobx-react-lite";
import {deleteReserve} from "../../http/reserveAPI";
import {toast} from "react-toastify";

const CancelReserve = observer(({show, onHide, car_item, onSubmit, reserve_item}) => {
    const {brand, model, generation} = useContext(Context);

    const handleSubmit = async () => {
        try {
            await deleteReserve(reserve_item.id);
            toast.success("Запись успешно отменена");
            onHide();
            onSubmit();
        } catch (error) {
            const message = error.response?.data?.message || 'Ошибка при удалении резервации';
            toast.error(message);
        }
    };


    return (
        <Modal show={show} onHide={onHide} centered size="lg" dialogClassName="rounded-4 shadow text-dark">

            <Modal.Header closeButton>
                <Modal.Title>Отмена записи на тест-драйв</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                Вы уверены, что хотите отменить запись на тест-драйв автомобиля
                <strong> {brand.getBrandTitleById(car_item.brand_id)} {model.getModelTitleById(car_item.model_id)} {generation.getGenerationTitleById(car_item.generation_id)}</strong>?
                <br/>
                <div className="mt-2">
                    {car_item.mileage > 100 && (
                        <><strong>VIN:</strong> {car_item.vin}<br/></>
                    )}
                    <strong>С:</strong> {format(new Date(reserve_item.start_date), 'dd.MM.yyyy HH:mm')}<br/>
                    <strong>До:</strong> {format(new Date(reserve_item.end_date), 'dd.MM.yyyy HH:mm')}
                </div>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="outline-secondary" onClick={onHide}>
                    Нет
                </Button>
                <Button variant="outline-danger" onClick={handleSubmit}>Да</Button>
            </Modal.Footer>
        </Modal>
    );
});

export default CancelReserve;
