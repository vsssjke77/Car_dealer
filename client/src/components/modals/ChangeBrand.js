import React, { useContext, useState } from 'react';
import { Button, Form, Modal } from 'react-bootstrap';
import { Context } from '../../index';
import { toast } from 'react-toastify';
import { updateBrand } from '../../http/brandAPI';
import Select from 'react-select';

const ChangeBrand = ({ show, onHide, onBrandChanged }) => {
  const { brand } = useContext(Context);
  const [selectedBrandId, setSelectedBrandId] = useState(null);
  const [newTitle, setNewTitle] = useState('');
  const [loading, setLoading] = useState(false);

  const brandOptions = brand.brands.map((b) => ({
    value: b.id,
    label: b.title,
  }));

  const handleSubmit = async () => {
    const trimmed = newTitle.trim();
    if (!selectedBrandId || !trimmed) {
      toast.error('Выберите марку и введите новое название');
      return;
    }
    if (trimmed.length > 15) {
      toast.error('Название не должно превышать 15 символов');
      return;
    }

    try {
      setLoading(true);
      await updateBrand(selectedBrandId.value, trimmed);
      toast.success('Марка обновлена');
      onBrandChanged();
      handleClose();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Ошибка при обновлении марки');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSelectedBrandId(null);
    setNewTitle('');
    onHide();
  };

  const isFormInvalid = !selectedBrandId || !newTitle.trim() || newTitle.trim().length > 15;

  return (
    <Modal show={show} onHide={handleClose} centered size="lg" dialogClassName="rounded-4 shadow text-dark">
      <Modal.Header closeButton>
        <Modal.Title>Изменить марку</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Form.Group className="mb-3">
            <Form.Label>Текущая марка</Form.Label>
            <Select
              options={brandOptions}
              value={selectedBrandId}
              onChange={(option) => setSelectedBrandId(option)}
              isClearable
              placeholder="Выберите марку"
              classNamePrefix="react-select"
            />
          </Form.Group>

          <Form.Group>
            <Form.Label>Новое название</Form.Label>
            <Form.Control
              type="text"
              placeholder="Введите новое название марки"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="form-control-lg"
              maxLength={100}
              isInvalid={newTitle.trim().length > 15}
            />
            <Form.Text muted>
              {newTitle.trim().length}/15 символов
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
          disabled={loading || isFormInvalid}
        >
          {loading ? 'Сохранение...' : 'Сохранить'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default ChangeBrand;
