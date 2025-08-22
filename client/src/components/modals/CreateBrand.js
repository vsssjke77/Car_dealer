import React, { useState } from 'react';
import { Button, Form, Modal } from 'react-bootstrap';
import { createBrand } from '../../http/brandAPI';
import { toast } from 'react-toastify';

const CreateBrand = ({ show, onHide, onBrandChanged }) => {
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    const trimmed = title.trim();
    if (!trimmed) {
      toast.error('Введите название марки');
      return;
    }
    if (trimmed.length > 15) {
      toast.error('Название не должно превышать 15 символов');
      return;
    }

    try {
      setLoading(true);
      await createBrand(trimmed);
      toast.success('Марка добавлена');
      setTitle('');
      onBrandChanged();
      onHide();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Ошибка при добавлении марки');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setTitle('');
    onHide();
  };

  const isTooLong = title.trim().length > 15;

  return (
    <Modal show={show} onHide={handleClose} centered size="lg" dialogClassName="rounded-4 shadow text-dark">
      <Modal.Header closeButton>
        <Modal.Title>Добавить новую марку</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Form.Group controlId="formBrandTitle">
            <Form.Label>Название марки</Form.Label>
            <Form.Control
              type="text"
              placeholder="Введите название марки автомобиля"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="form-control-lg"
              autoFocus
              isInvalid={isTooLong}
            />
            <Form.Text muted>
              {title.trim().length}/15 символов
            </Form.Text>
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
          disabled={loading || !title.trim() || isTooLong}
        >
          {loading ? 'Добавление...' : 'Добавить'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default CreateBrand;
