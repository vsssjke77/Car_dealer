import React, { useContext, useState } from 'react';
import { Button, Col, Form, Modal, Row } from 'react-bootstrap';
import { Context } from '../../index';
import { createGeneration } from '../../http/generationAPI';
import { toast } from 'react-toastify';
import { observer } from 'mobx-react-lite';
import Select from 'react-select';

const CreateGeneration = observer(({ show, onHide, onGenerationChanged }) => {
  const { brand, model } = useContext(Context);
  const [title, setTitle] = useState('');
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [selectedModel, setSelectedModel] = useState(null);
  const [startYear, setStartYear] = useState('');
  const [endYear, setEndYear] = useState('');
  const [loading, setLoading] = useState(false);

  const currentYear = new Date().getFullYear();
  const isTooLong = title.trim().length > 25;

  const brandOptions = brand.brands.map(b => ({ value: b.id, label: b.title }));
  const modelOptions = model.modelsForBrand.map(m => ({ value: m.id, label: m.title }));

  const handleBrandSelect = (selected) => {
    setSelectedBrand(selected);
    setSelectedModel(null);
    if (selected) {
      const filteredModels = model.models.filter((m) => m.brand_id === selected.value);
      model.setModelsForBrand(filteredModels);
    } else {
      model.setModelsForBrand([]);
    }
  };

  const handleSubmit = async () => {
    const trimmed = title.trim();
    const start = parseInt(startYear);
    const end = parseInt(endYear);

    if (!trimmed || !selectedModel || !startYear || !endYear) {
      toast.error('Заполните все поля');
      return;
    }

    if (trimmed.length > 25) {
      toast.error('Название не должно превышать 25 символов');
      return;
    }

    if (
      isNaN(start) || isNaN(end) ||
      start < 1885 || end < 1885 ||
      start > currentYear || end > currentYear ||
      end < start
    ) {
      toast.error(`Введите корректные года (от 1885 до ${currentYear})`);
      return;
    }

    try {
      setLoading(true);
      await createGeneration({
        title: trimmed,
        modelId: selectedModel.value,
        startYear: start,
        endYear: end
      });
      toast.success('Поколение добавлено');
      handleClose();
      onGenerationChanged();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Ошибка при добавлении поколения');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (['-', 'e', 'E', '+', '/', '*'].includes(e.key)) {
      e.preventDefault();
    }
  };

  const handleClose = () => {
    setTitle('');
    setSelectedBrand(null);
    setSelectedModel(null);
    setStartYear('');
    setEndYear('');
    model.setModelsForBrand([]);
    onHide();
  };

  return (
    <Modal show={show} onHide={handleClose} centered size="lg" dialogClassName="rounded-4 shadow text-dark">
      <Modal.Header closeButton>
        <Modal.Title>Добавить поколение</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Form.Group className="mb-3">
            <Form.Label>Марка</Form.Label>
            <Select
              options={brandOptions}
              value={selectedBrand}
              onChange={handleBrandSelect}
              isClearable
              placeholder="Выберите марку"
              classNamePrefix="react-select"
              isDisabled={loading}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Модель</Form.Label>
            <Select
              options={modelOptions}
              value={selectedModel}
              onChange={setSelectedModel}
              isClearable
              placeholder="Выберите модель"
              classNamePrefix="react-select"
              isDisabled={!selectedBrand || loading}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Название поколения</Form.Label>
            <Form.Control
              type="text"
              placeholder="Введите название поколения"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="form-control-lg"
              isInvalid={isTooLong}
              disabled={loading}
            />
            <Form.Text muted>{title.trim().length}/25 символов</Form.Text>
          </Form.Group>

          <Row>
            <Col>
              <Form.Group className="mb-3">
                <Form.Label>Год начала</Form.Label>
                <Form.Control
                  type="number"
                  placeholder="например, 2015"
                  value={startYear}
                  onKeyDown={handleKeyDown}
                  onChange={(e) => setStartYear(e.target.value)}
                  min="1885"
                  max={currentYear}
                  disabled={loading}
                />
              </Form.Group>
            </Col>
            <Col>
              <Form.Group className="mb-3">
                <Form.Label>Год окончания</Form.Label>
                <Form.Control
                  type="number"
                  placeholder="например, 2022"
                  value={endYear}
                  onKeyDown={handleKeyDown}
                  onChange={(e) => setEndYear(e.target.value)}
                  min="1885"
                  max={currentYear}
                  disabled={loading}
                />
              </Form.Group>
            </Col>
          </Row>
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose} disabled={loading}>
          Отмена
        </Button>
        <Button
          variant="primary"
          onClick={handleSubmit}
          disabled={loading || !title.trim() || !selectedModel || isTooLong}
        >
          {loading ? 'Добавление...' : 'Добавить'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
});

export default CreateGeneration;
