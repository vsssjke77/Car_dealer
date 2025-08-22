import React, { useContext, useState, useEffect } from 'react';
import { Button, Form, Modal, Row, Col } from 'react-bootstrap';
import { Context } from '../../index';
import { createMaintenance, addPartToMaintenance } from '../../http/maintenanceAPI';
import { toast } from 'react-toastify';
import dayjs from 'dayjs';
import Select from 'react-select';
import { AnimatePresence, motion } from 'framer-motion';

const CreateMaintenance = ({ show, onHide }) => {
  const { car, part, brand, model, generation } = useContext(Context);

  const [selectedCar, setSelectedCar] = useState(null);
  const [installDate, setInstallDate] = useState(new Date());
  const [partList, setPartList] = useState([{ partId: null, quantity: 1 }]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (show) {
      setInstallDate(new Date());
      setSelectedCar(null);
      setPartList([{ partId: null, quantity: 1 }]);
      setError("");
    }
  }, [show]);

  const carOptions = car.cars.map((c) => ({
    value: c.id,
    label: `${brand.getBrandTitleById(c.brand_id)} ${model.getModelTitleById(c.model_id)} ${generation.getGenerationTitleById(c.generation_id)} (${c.vin})`,
  }));

  const partOptions = part.parts.map((p) => ({
    value: p.id,
    label: p.name,
  }));

  const handleAddPartRow = () => {
    setPartList([...partList, { partId: null, quantity: 1 }]);
  };

  const handlePartChange = (index, field, value) => {
    const updated = [...partList];
    updated[index][field] = value;
    setPartList(updated);
  };

  const handleDeleteRow = (index) => {
    const updated = [...partList];
    updated.splice(index, 1);
    setPartList(updated);
  };

  const handleSubmit = async () => {
    if (!selectedCar || !installDate || partList.length === 0 || partList.some(p => !p.partId || !p.quantity || p.quantity < 1)) {
      toast.error('Заполните все поля корректно!');
      return;
    }

    try {
      const maintenance = await createMaintenance(installDate, partList.length, selectedCar.value);
      if (!maintenance?.id) {
        toast.error('Ошибка при создании записи обслуживания: нет ID');
        return;
      }

      for (const item of partList) {
        await addPartToMaintenance(maintenance.id, item.partId.value, item.quantity);
      }

      toast.success('Запись обслуживания успешно добавлена');
      onHide();
    } catch (e) {
      console.error(e);
      toast.error('Ошибка при создании записи обслуживания');
    }
  };

  const isInvalid = !selectedCar || partList.some(p => !p.partId || !p.quantity || p.quantity < 1);

  const handleKeyDown = (e) => {
    if (["-", "e", "E", "+", "/", "*"].includes(e.key)) {
      e.preventDefault();
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered size="lg" dialogClassName="rounded-4 shadow text-dark">
      <Modal.Header closeButton>
        <Modal.Title>Добавить обслуживание</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Form.Group>
            <Form.Label>Дата установки</Form.Label>
            <Form.Control
              value={dayjs(installDate).format('DD.MM.YYYY HH:mm')}
              readOnly
              disabled
              className="form-control"
            />
          </Form.Group>

          <Form.Group className="mt-3">
            <Form.Label>Выберите автомобиль</Form.Label>
            <Select
              options={carOptions}
              value={selectedCar}
              onChange={setSelectedCar}
              placeholder="Выберите автомобиль"
              isClearable
              classNamePrefix="react-select"
            />
          </Form.Group>

          <hr />
          <h5>Детали</h5>

          <AnimatePresence>
            {partList.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.25 }}
              >
                <Row className="mb-2 align-items-center">
                  <Col>
                    <Select
                      options={partOptions}
                      value={item.partId}
                      onChange={(option) => handlePartChange(index, 'partId', option)}
                      isClearable
                      placeholder="Выберите деталь"
                      classNamePrefix="react-select"
                    />
                  </Col>
                  <Col>
                    <Form.Control
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => handlePartChange(index, 'quantity', parseInt(e.target.value) || 1)}
                      onKeyDown={handleKeyDown}
                      placeholder="Кол-во"
                    />
                  </Col>
                  <Col xs="auto">
                    <Button variant="outline-danger" onClick={() => handleDeleteRow(index)}>
                      🗑
                    </Button>
                  </Col>
                </Row>
              </motion.div>
            ))}
          </AnimatePresence>

          <Button variant="outline-success" className="mt-3" onClick={handleAddPartRow}>
            + Добавить ещё деталь
          </Button>

          {error && <div className="text-danger mt-3">{error}</div>}
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Отмена
        </Button>
        <Button variant="primary" onClick={handleSubmit} disabled={isInvalid}>
          Добавить
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default CreateMaintenance;
