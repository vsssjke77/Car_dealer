import React, { useContext, useState, useEffect } from 'react';
import { Button, Form, Modal, Row, Col, OverlayTrigger, Tooltip } from "react-bootstrap";
import { updateMaintenance, addPartToMaintenance, removePartFromMaintenance } from "../../http/maintenanceAPI";
import { Context } from "../../index";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "react-toastify";
import dayjs from "dayjs";
import Select from 'react-select';

const ChangeMaintenance = ({ show, maintenance_item, onHide, onDataChanged }) => {
  const { part } = useContext(Context);
  const [installDate, setInstallDate] = useState(maintenance_item.install_date);
  const [partsState, setPartsState] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    setPartsState(
      maintenance_item.parts.map(p => ({
        partId: {
          value: p.id,
          label: p.name
        },
        quantity: p.maintenance_part.quantity,
        toDelete: false
      }))
    );
    setInstallDate(maintenance_item.install_date);
  }, [maintenance_item]);

  const partOptions = part.parts.map(p => ({
    value: p.id,
    label: p.name
  }));

  const handlePartChange = (index, field, value) => {
    const updated = [...partsState];
    updated[index][field] = value;
    setPartsState(updated);
  };

  const handleAddRow = () => {
    setPartsState([...partsState, { partId: null, quantity: 1, toDelete: false }]);
  };

  const handleDeleteRow = (index) => {
    const updated = [...partsState];
    updated[index].toDelete = true;
    setPartsState(updated);
  };

  const handleSubmit = async () => {
    if (partsState.length === 0) return setError("Добавьте хотя бы одну деталь");

    for (const item of partsState) {
      if (!item.partId || !item.quantity || item.quantity < 1) {
        toast.error("Заполните все поля деталей");
        return setError("Проверьте выбор деталей и количество (≥ 1)");
      }
    }

    try {
      for (const oldPart of maintenance_item.parts) {
        await removePartFromMaintenance(maintenance_item.id, oldPart.id);
      }

      for (const item of partsState) {
        if (!item.toDelete) {
          await addPartToMaintenance(maintenance_item.id, item.partId.value, item.quantity);
        }
      }

      onDataChanged();
      toast.success("Изменения успешно сохранены");
      onHide();
    } catch (e) {
      toast.error("Ошибка при сохранении изменений");
      setError("Ошибка при сохранении изменений");
    }
  };

  const handleKeyDown = (e) => {
    if (['-', 'e', 'E', '+', '/', '*'].includes(e.key)) {
      e.preventDefault();
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered size="lg" dialogClassName="rounded-4 shadow text-dark">
      <Modal.Header closeButton>
        <Modal.Title>Редактировать обслуживание</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Form.Group>
            <Form.Label>Дата установки</Form.Label>
            <Form.Control
              value={dayjs(installDate).format('DD.MM.YYYY HH:mm')}
              readOnly
              disabled
              className="form-control-lg"
            />
          </Form.Group>

          <hr />
          <h5 className="mt-4">Детали</h5>

          <AnimatePresence>
            {partsState.map((item, index) => {
              const rowContent = (
                <Row
                  key={index}
                  className={`mb-2 align-items-center ${item.toDelete ? 'opacity-50 text-decoration-line-through' : ''}`}
                >
                  <Col>
                    <Select
                      options={partOptions}
                      value={item.partId}
                      onChange={(option) => handlePartChange(index, 'partId', option)}
                      isClearable
                      placeholder="Выберите деталь"
                      isDisabled={item.toDelete}
                      classNamePrefix="react-select"
                    />
                  </Col>
                  <Col>
                    <Form.Control
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) =>
                        handlePartChange(index, 'quantity', parseInt(e.target.value) || 1)
                      }
                      onKeyDown={handleKeyDown}
                      disabled={item.toDelete}
                      placeholder="Кол-во"
                    />
                  </Col>
                  <Col xs="auto">
                    {item.toDelete ? (
                      <Button
                        variant="outline-secondary"
                        onClick={() => {
                          const updated = [...partsState];
                          updated[index].toDelete = false;
                          setPartsState(updated);
                        }}
                      >
                        ↩ Отменить
                      </Button>
                    ) : (
                      <Button
                        variant="outline-danger"
                        onClick={() => handleDeleteRow(index)}
                      >
                        🗑
                      </Button>
                    )}
                  </Col>
                </Row>
              );

              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.25 }}
                >
                  {item.toDelete ? (
                    <OverlayTrigger
                      placement="top"
                      overlay={<Tooltip>Будет удалено при сохранении</Tooltip>}
                    >
                      <div>{rowContent}</div>
                    </OverlayTrigger>
                  ) : rowContent}
                </motion.div>
              );
            })}
          </AnimatePresence>

          <Button variant="outline-success" className="mt-3" onClick={handleAddRow}>
            + Добавить ещё деталь
          </Button>

          {error && <div className="text-danger mt-3">{error}</div>}
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>Отмена</Button>
        <Button variant="primary" onClick={handleSubmit}>Сохранить</Button>
      </Modal.Footer>
    </Modal>
  );
};

export default ChangeMaintenance;
