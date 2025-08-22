import React, { useContext, useState } from 'react';
import { Button, Form, Modal } from 'react-bootstrap';
import { Context } from '../../index';
import { fetchModelsForBrand, updateModel } from '../../http/modelAPI';
import { observer } from 'mobx-react-lite';
import { toast } from 'react-toastify';
import Select from 'react-select';

const ChangeModel = observer(({ show, onHide, onModelChanged }) => {
  const { brand, model } = useContext(Context);

  const [title, setTitle] = useState('');
  const [selectedBrandOption, setSelectedBrandOption] = useState(null);
  const [selectedModelOption, setSelectedModelOption] = useState(null);
  const [newBrandOption, setNewBrandOption] = useState(null);
  const [loading, setLoading] = useState(false);

  const brandOptions = brand.brands.map((b) => ({ value: b.id, label: b.title }));
  const modelOptions = model.modelsForBrand.map((m) => ({ value: m.id, label: m.title }));

  const handleSelectBrand = async (option) => {
    setSelectedBrandOption(option);
    setSelectedModelOption(null);
    setTitle('');
    model.setModelsForBrand([]);
    if (option) {
      const models = await fetchModelsForBrand(option.value);
      model.setModelsForBrand(models);
    }
  };

  const handleSelectModel = (option) => {
    setSelectedModelOption(option);
    const selected = model.modelsForBrand.find((m) => m.id === option?.value);
    if (selected) setTitle(selected.title);
    else setTitle('');
  };

  const handleSubmit = async () => {
    const trimmed = title.trim();
    if (!trimmed || !selectedModelOption || !newBrandOption) {
      toast.error('Заполните все поля');
      return;
    }
    if (trimmed.length > 15) {
      toast.error('Название не должно превышать 15 символов');
      return;
    }
    try {
      setLoading(true);
      await updateModel(selectedModelOption.value, trimmed, newBrandOption.value);
      toast.success('Модель изменена');
      handleClose();
      onModelChanged();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Ошибка при изменении модели');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setTitle('');
    setSelectedBrandOption(null);
    setSelectedModelOption(null);
    setNewBrandOption(null);
    model.setModelsForBrand([]);
    onHide();
  };

  const isTooLong = title.trim().length > 15;

  return (
    <Modal show={show} onHide={handleClose} size="lg" centered dialogClassName="rounded-4 shadow text-dark">
      <Modal.Header closeButton>
        <Modal.Title>Изменить модель</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Form.Group className="mb-3">
            <Form.Label>Марка</Form.Label>
            <Select
              options={brandOptions}
              value={selectedBrandOption}
              onChange={handleSelectBrand}
              isClearable
              isDisabled={loading}
              placeholder="Выберите марку"
              classNamePrefix="react-select"
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Модель</Form.Label>
            <Select
              options={modelOptions}
              value={selectedModelOption}
              onChange={handleSelectModel}
              isClearable
              isDisabled={!selectedBrandOption || loading}
              placeholder="Выберите модель"
              classNamePrefix="react-select"
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Новая марка</Form.Label>
            <Select
              options={brandOptions}
              value={newBrandOption}
              onChange={setNewBrandOption}
              isClearable
              isDisabled={loading}
              placeholder="Выберите новую марку"
              classNamePrefix="react-select"
            />
          </Form.Group>

          <Form.Group>
            <Form.Label>Новое название модели</Form.Label>
            <Form.Control
              type="text"
              placeholder="Введите новое название модели"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="form-control-lg"
              isInvalid={isTooLong}
              disabled={loading}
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
          disabled={
            loading ||
            !title.trim() ||
            !selectedModelOption ||
            !newBrandOption ||
            isTooLong
          }
        >
          {loading ? 'Сохранение...' : 'Сохранить'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
});

export default ChangeModel;
