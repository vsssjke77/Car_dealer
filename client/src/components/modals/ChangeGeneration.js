import React, { useContext, useState } from 'react';
import { Button, Form, Modal, Row, Col } from 'react-bootstrap';
import { Context } from '../../index';
import { updateGeneration } from '../../http/generationAPI';
import { toast } from 'react-toastify';
import { observer } from 'mobx-react-lite';
import Select from 'react-select';

const ChangeGeneration = observer(({ show, onHide, onGenerationChanged }) => {
  const { brand, model, generation } = useContext(Context);

  const [selectedBrand, setSelectedBrand] = useState(null);
  const [selectedModel, setSelectedModel] = useState(null);
  const [selectedGeneration, setSelectedGeneration] = useState(null);
  const [newTitle, setNewTitle] = useState('');
  const [startYear, setStartYear] = useState('');
  const [endYear, setEndYear] = useState('');
  const [loading, setLoading] = useState(false);

  const currentYear = new Date().getFullYear();
  const isTooLong = newTitle.trim().length > 15;

  const brandOptions = brand.brands.map((b) => ({ value: b.id, label: b.title }));
  const modelOptions = model.modelsForBrand.map((m) => ({ value: m.id, label: m.title }));
  const generationOptions = generation.generationsForModel.map((g) => ({
    value: g.id,
    label: g.title,
  }));

  const handleSelectBrand = (selected) => {
    setSelectedBrand(selected);
    setSelectedModel(null);
    setSelectedGeneration(null);
    setNewTitle('');
    setStartYear('');
    setEndYear('');
    if (selected) {
      const models = model.models.filter((m) => m.brand_id === selected.value);
      model.setModelsForBrand(models);
    } else {
      model.setModelsForBrand([]);
    }
    generation.setGenerationsForModel([]);
  };

  const handleSelectModel = (selected) => {
    setSelectedModel(selected);
    setSelectedGeneration(null);
    setNewTitle('');
    setStartYear('');
    setEndYear('');
    if (selected) {
      const gens = generation.generations.filter((g) => g.model_id === selected.value);
      generation.setGenerationsForModel(gens);
    } else {
      generation.setGenerationsForModel([]);
    }
  };

  const handleSelectGeneration = (selected) => {
    setSelectedGeneration(selected);
    const found = generation.generations.find((g) => g.id === selected?.value);
    if (found) {
      setNewTitle(found.title);
      setStartYear(found.start_year || '');
      setEndYear(found.end_year || '');
    } else {
      setNewTitle('');
      setStartYear('');
      setEndYear('');
    }
  };

  const handleSubmit = async () => {
    const trimmed = newTitle.trim();
    const start = parseInt(startYear);
    const end = parseInt(endYear);

    if (!trimmed || !selectedGeneration || !startYear || !endYear) {
      toast.error('Заполните все поля');
      return;
    }

    if (trimmed.length > 15) {
      toast.error('Название не должно превышать 15 символов');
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
      await updateGeneration(selectedGeneration.value, {
        title: trimmed,
        modelId: selectedModel.value,
        startYear: start,
        endYear: end,
      });
      toast.success('Поколение обновлено');
      handleClose();
      onGenerationChanged();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Ошибка при изменении поколения');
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
    setSelectedBrand(null);
    setSelectedModel(null);
    setSelectedGeneration(null);
    setNewTitle('');
    setStartYear('');
    setEndYear('');
    model.setModelsForBrand([]);
    generation.setGenerationsForModel([]);
    onHide();
  };

  return (
    <Modal show={show} onHide={handleClose} centered size="lg" dialogClassName="rounded-4 shadow text-dark">
      <Modal.Header closeButton>
        <Modal.Title>Изменить поколение</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Form.Group className="mb-3">
            <Form.Label>Марка</Form.Label>
            <Select
              options={brandOptions}
              value={selectedBrand}
              onChange={handleSelectBrand}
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
              onChange={handleSelectModel}
              isClearable
              placeholder="Выберите модель"
              classNamePrefix="react-select"
              isDisabled={!selectedBrand || loading}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Поколение</Form.Label>
            <Select
              options={generationOptions}
              value={selectedGeneration}
              onChange={handleSelectGeneration}
              isClearable
              placeholder="Выберите поколение"
              classNamePrefix="react-select"
              isDisabled={!selectedModel || loading}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Новое название поколения</Form.Label>
            <Form.Control
              type="text"
              placeholder="Введите новое название"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="form-control-lg"
              isInvalid={isTooLong}
              disabled={loading}
            />
            <Form.Text muted>{newTitle.trim().length}/15 символов</Form.Text>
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
          disabled={loading || !selectedGeneration || !newTitle.trim() || isTooLong}
        >
          {loading ? 'Сохранение...' : 'Сохранить'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
});

export default ChangeGeneration;
