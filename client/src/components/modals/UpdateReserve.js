import React, {useContext, useState, useEffect} from 'react';
import {Button, Form, Modal, OverlayTrigger, Tooltip} from "react-bootstrap";
import DatePicker, {registerLocale} from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import ru from 'date-fns/locale/ru';
import {Context} from "../../index";
import {updateReserve} from "../../http/reserveAPI";
import {setHours, setMinutes, setSeconds, setMilliseconds, isSameDay} from 'date-fns';
import {observer} from "mobx-react-lite";
import {toast} from "react-toastify";

registerLocale('ru', ru);

const UpdateReserve = observer(({show, onHide, reserve_item, car_item, onSubmit}) => {
    const {reserve, brand, model} = useContext(Context);

    const [selectedDate, setSelectedDate] = useState(new Date(reserve_item.start_date));
    const [selectedTime, setSelectedTime] = useState(new Date(reserve_item.start_date).getHours());

    useEffect(() => {
        setSelectedDate(new Date(reserve_item.start_date));
        setSelectedTime(new Date(reserve_item.start_date).getHours());
    }, [reserve_item]);

    const hoursOptions = Array.from({length: 8}, (_, i) => 10 + i);

    const reservedTimes = reserve.reservesForCar
        .filter(r => r.status === 'booked' && r.id !== reserve_item.id) // исключаем текущую
        .map(r => ({
            start: new Date(r.start_date),
            end: new Date(r.end_date)
        }))
        .filter(r => isSameDay(r.start, selectedDate));

    const isSlotDisabled = (hour) => {
        const now = new Date();
        const start = setHours(setMinutes(setSeconds(setMilliseconds(new Date(selectedDate), 0), 0), 0), hour);
        const end = setHours(setMinutes(setSeconds(setMilliseconds(new Date(selectedDate), 0), 0), 0), hour + 1);

        if (isSameDay(selectedDate, now) && start <= now) return true;

        return reservedTimes.some(r =>
            (start >= r.start && start < r.end) || (end > r.start && end <= r.end)
        );
    };

    const handleSubmit = async () => {
        if (selectedTime === null) {
            toast.error('Пожалуйста, выберите время.');
            return;
        }

        const start = setHours(setMinutes(setSeconds(setMilliseconds(new Date(selectedDate), 0), 0), 0), selectedTime);
        const end = setHours(setMinutes(setSeconds(setMilliseconds(new Date(selectedDate), 0), 0), 0), selectedTime + 1);

        try {
            await updateReserve(reserve_item.id, start, end);
            toast.success('Бронирование успешно обновлено');
            onSubmit();
            handleClose();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Ошибка при обновлении брони');
        }
    };

    const handleClose = () => {
        setSelectedDate(new Date(reserve_item.start_date));
        setSelectedTime(new Date(reserve_item.start_date).getHours());
        onHide();
    };

    const isUserSlotTaken = (hour) => {
    const start = setHours(setMinutes(setSeconds(setMilliseconds(new Date(selectedDate), 0), 0), 0), hour);
    const end = setHours(setMinutes(setSeconds(setMilliseconds(new Date(selectedDate), 0), 0), 0), hour + 1);

    return reserve.reservesForUser
        .filter(r => r.status === 'booked' && r.car_id !== car_item.id)
        .some(r => {
            const userStart = new Date(r.start_date).getTime();
            const userEnd = new Date(r.end_date).getTime();
            return (
                (start.getTime() >= userStart && start.getTime() < userEnd) ||
                (end.getTime() > userStart && end.getTime() <= userEnd)
            );
        });
};

    return (
        <Modal show={show} onHide={handleClose} centered size="lg" dialogClassName="rounded-4 shadow text-dark">
            <Modal.Header closeButton>
                <Modal.Title>Изменение бронирования</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                Измените дату и время для
                машины {brand.getBrandTitleById(car_item.brand_id)} {model.getModelTitleById(car_item.model_id)}:
                <Form.Group className="mt-3">
                    <Form.Label>Выберите дату:</Form.Label>
                    <DatePicker
                        selected={selectedDate}
                        onChange={date => {
                            setSelectedDate(date);
                            setSelectedTime(null);
                        }}
                        minDate={new Date()}
                        dateFormat="dd.MM.yyyy"
                        locale="ru"
                        className="form-control"
                    />
                </Form.Group>

                <Form.Group className="mt-3">
                    <Form.Label>Выберите время:</Form.Label>
                    <div className="d-flex flex-wrap gap-2">
                        {hoursOptions.map(hour => {
    const disabled = isSlotDisabled(hour);
    const userConflict = isUserSlotTaken(hour);
    const label = `${hour}:00 – ${hour + 1}:00`;

    return (
        <OverlayTrigger
            key={hour}
            placement="top"
            overlay={
                disabled
                    ? <Tooltip>Слот занят</Tooltip>
                    : userConflict
                        ? <Tooltip>У вас уже есть другая бронь на это время</Tooltip>
                        : <></>
            }
        >
            <span className="d-inline-block">
                <Button
                    style={{
                        pointerEvents: disabled || userConflict ? 'none' : 'auto',
                        opacity: disabled || userConflict ? 0.65 : 1
                    }}
                    variant={
                        disabled
                            ? 'secondary'
                            : userConflict
                                ? 'danger'
                                : selectedTime === hour
                                    ? 'success'
                                    : 'outline-primary'
                    }
                    disabled={disabled || userConflict}
                    onClick={() => setSelectedTime(hour)}
                >
                    {label}
                </Button>
            </span>
        </OverlayTrigger>
    );
})}
                    </div>
                </Form.Group>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={handleClose}>Отмена</Button>
                <Button variant="primary" onClick={handleSubmit}>Сохранить</Button>
            </Modal.Footer>
        </Modal>
    );
});

export default UpdateReserve;
