import React, { useState } from 'react';
import { Button, Form, Modal } from 'react-bootstrap';
import { createPart } from '../../http/partAPI';
import { toast } from 'react-toastify';

const CreatePart = ({ show, onHide, onPartChanged }) => {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [loading, setLoading] = useState(false);

  const MAX_NAME_LENGTH = 30;
  const isNameTooLong = name.trim().length > MAX_NAME_LENGTH;

  const handleKeyDown = (e) => {
    if (['-', 'e', 'E', '+', '/', '*'].includes(e.key)) {
      e.preventDefault();
    }
  };

  const handleSubmit = async () => {
    const trimmedName = name.trim();
    const numericPrice = Number(price);

    if (!trimmedName || isNameTooLong || !price || isNaN(numericPrice) || numericPrice <= 0) {
      toast.error('Введите корректные данные');
      return;
    }

    try {
      setLoading(true);
      await createPart(trimmedName, numericPrice);
      toast.success('Деталь добавлена');
      handleClose();
      onPartChanged();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Ошибка при добавлении детали');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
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
        <Modal.Title>Добавить новую деталь</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Form.Group className="mb-3">
            <Form.Label>Название детали</Form.Label>
            <Form.Control
              type="text"
              placeholder="Введите название детали"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="form-control-lg"
              isInvalid={isNameTooLong}
              disabled={loading}
            />
            <Form.Text muted>
              {name.trim().length}/{MAX_NAME_LENGTH} символов
            </Form.Text>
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
            !name.trim() ||
            isNameTooLong ||
            !price ||
            isNaN(Number(price)) ||
            Number(price) <= 0
          }
        >
          {loading ? 'Добавление...' : 'Добавить'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default CreatePart;
