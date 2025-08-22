import React, { useContext, useState } from 'react';
import { Button, Form, Modal } from 'react-bootstrap';
import { Context } from '../../index';
import { createModel } from '../../http/modelAPI';
import { observer } from 'mobx-react-lite';
import { toast } from 'react-toastify';
import Select from 'react-select';

const CreateModel = observer(({ show, onHide, onModelChanged }) => {
  const { brand } = useContext(Context);
  const [title, setTitle] = useState('');
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [loading, setLoading] = useState(false);

  const brandOptions = brand.brands.map((b) => ({
    value: b.id,
    label: b.title,
  }));

  const handleSubmit = async () => {
    const trimmed = title.trim();
    if (!selectedBrand || !trimmed) {
      toast.error('Выберите марку и введите название модели');
      return;
    }
    if (trimmed.length > 15) {
      toast.error('Название не должно превышать 15 символов');
      return;
    }

    try {
      setLoading(true);
      await createModel(trimmed, selectedBrand.value);
      toast.success('Модель добавлена');
      onModelChanged();
      handleClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Ошибка при добавлении модели');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setTitle('');
    setSelectedBrand(null);
    onHide();
  };

  const isTooLong = title.trim().length > 15;

  return (
    <Modal show={show} onHide={handleClose} centered size="lg" dialogClassName="rounded-4 shadow text-dark">
      <Modal.Header closeButton>
        <Modal.Title>Добавить новую модель</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Form.Group className="mb-3">
            <Form.Label>Марка</Form.Label>
            <Select
              options={brandOptions}
              value={selectedBrand}
              onChange={(option) => setSelectedBrand(option)}
              isClearable
              placeholder="Выберите марку"
              classNamePrefix="react-select"
            />
          </Form.Group>

          <Form.Group>
            <Form.Label>Название модели</Form.Label>
            <Form.Control
              type="text"
              placeholder="Введите название модели автомобиля"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="form-control-lg"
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
          disabled={loading || !title.trim() || !selectedBrand || isTooLong}
        >
          {loading ? 'Добавление...' : 'Добавить'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
});

export default CreateModel;
