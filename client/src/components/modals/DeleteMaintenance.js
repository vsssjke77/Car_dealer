import React, { useContext, useEffect, useState } from 'react';
import { Button, Form, Modal, Spinner } from "react-bootstrap";
import { fetchParts } from "../../http/partAPI";
import { Context } from "../../index";
import { observer } from "mobx-react-lite";
import { deleteMaintenance } from "../../http/maintenanceAPI";
import { toast } from "react-toastify";

const DeleteMaintenance = observer(({ show, maintenance_item, onHide, onDeleteMaintenance, onDataChanged }) => {
    const { part } = useContext(Context);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchParts().then(data => part.setParts(data));
    }, [part]);

    const handleSubmit = async () => {
        setLoading(true);
        try {
            await deleteMaintenance(maintenance_item.id);
            onDeleteMaintenance();
            onDataChanged();
            toast.success("Запись ТО удалена успешно");
            onHide();

        } catch (error) {
            if (error.response && error.response.data && error.response.data.message) {
                toast.error(error.response.data.message);
            } else {
                toast.error('Ошибка при удалении записи ТО');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            show={show}
            onHide={onHide}
            size="md"
            centered
            dialogClassName="rounded-4 shadow text-dark"
        >
            <Modal.Header closeButton>
                <Modal.Title>Удалить запись ТО</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <Form className="text-center">
                    <p className="mb-4">Вы уверены, что хотите удалить эту запись обслуживания?</p>
                    {loading ? (
                        <div className="d-flex justify-content-center">
                            <Spinner animation="border" variant="danger" />
                        </div>
                    ) : (
                        <div className="d-flex justify-content-center gap-3">
                            <Button variant="secondary" onClick={onHide}>Отмена</Button>
                            <Button variant="danger" onClick={handleSubmit}>Удалить</Button>
                        </div>
                    )}
                </Form>
            </Modal.Body>
        </Modal>
    );
});

export default DeleteMaintenance;