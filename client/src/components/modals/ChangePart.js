import React, { useContext, useState } from 'react';
import { Button, Form, Modal } from 'react-bootstrap';
import { updatePart } from '../../http/partAPI';
import { Context } from '../../index';
import { observer } from 'mobx-react-lite';
import { toast } from 'react-toastify';
import Select from 'react-select';
import edit_icon from "../../assets/edit_icon.png";
import del_icon from "../../assets/del_icon.png";

const ChangePart = observer(({ show, onHide, onPartChanged }) => {
  const { part } = useContext(Context);
  const [selectedPart, setSelectedPart] = useState(null);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [loading, setLoading] = useState(false);

  const MAX_NAME_LENGTH = 30;
  const isNameTooLong = name.trim().length > MAX_NAME_LENGTH;

  const partOptions = part.parts.map(p => ({
    value: p.id,
    label: p.name,
  }));

  const handleKeyDown = (e) => {
    if (['-', 'e', 'E', '+', '/', '*'].includes(e.key)) {
      e.preventDefault();
    }
  };

  const handleSelect = (option) => {
    setSelectedPart(option);
    if (option) {
      const found = part.parts.find(p => p.id === option.value);
      if (found) {
        setName(found.name);
        setPrice(found.price);
      }
    } else {
      setName('');
      setPrice('');
    }
  };

  const handleSubmit = async () => {
    const trimmed = name.trim();
    const numericPrice = Number(price);

    if (!selectedPart || !trimmed || isNameTooLong || isNaN(numericPrice) || numericPrice <= 0) {
      toast.error('Введите корректные данные');
      return;
    }

    try {
      setLoading(true);
      await updatePart(selectedPart.value, trimmed, numericPrice);
      toast.success('Деталь обновлена');
      handleClose();
      onPartChanged();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Ошибка при обновлении детали');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSelectedPart(null);
    setName('');
    setPrice('');
    onHide();
  };

  return (
    <Modal
      show={show}
      onHide={handleClose}
      centered
      size="lg"
      dialogClassName="rounded-4 shadow text-dark"
    >
      <Modal.Header closeButton>
        <Modal.Title>Изменить деталь</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Form.Group className="mb-3">
            <Form.Label>Деталь</Form.Label>
            <Select
              options={partOptions}
              value={selectedPart}
              onChange={handleSelect}
              isClearable
              placeholder="Выберите деталь"
              classNamePrefix="react-select"
              isDisabled={loading}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Название</Form.Label>
            <Form.Control
              type="text"
              placeholder="Введите название"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="form-control-lg"
              isInvalid={isNameTooLong}
              disabled={loading}
            />
            <Form.Text muted>{name.trim().length}/30 символов</Form.Text>
          </Form.Group>

          <Form.Group>
            <Form.Label>Цена</Form.Label>
            <Form.Control
              type="number"
              placeholder="Введите цену"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              onKeyDown={handleKeyDown}
              min={1}
              className="form-control-lg"
              disabled={loading}
            />
          </Form.Group>
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose} disabled={loading}>
          Отмена
        </Button>
        <Button
          variant="primary"
          onClick={handleSubmit}
          disabled={
            loading ||
            !selectedPart ||
            !name.trim() ||
            isNameTooLong ||
            !price ||
            isNaN(Number(price)) ||
            Number(price) <= 0
          }
        >
          {loading ? 'Сохранение...' : 'Сохранить'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
});

export default ChangePart;