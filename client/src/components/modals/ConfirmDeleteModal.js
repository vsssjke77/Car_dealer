import React from 'react';
import { Modal, Button } from 'react-bootstrap';

const ConfirmDeleteModal = ({
  show,
  onHide,
  onConfirm,
  entityName,
  entityLabel,
  relations,
  loading = false,
}) => {
  const pluralize = (count, forms) => {
    if (count % 10 === 1 && count % 100 !== 11) return forms[0];
    if ([2, 3, 4].includes(count % 10) && ![12, 13, 14].includes(count % 100)) return forms[1];
    return forms[2];
  };

  const labelMap = {
    models: ['модель', 'модели', 'моделей'],
    generations: ['поколение', 'поколения', 'поколений'],
    cars: ['машина', 'машины', 'машин'],
    maintenances: ['запись ТО', 'записи ТО', 'записей ТО'],
    reserves: ['запись на тест-драйв', 'записи на тест-драйв', 'записей на тест-драйв'],
    usedInMaintenances: ['использование в ТО', 'использования в ТО', 'использований в ТО'],
  };

  return (
    <Modal show={show} onHide={onHide} centered dialogClassName="rounded-4 text-dark">
      <Modal.Header closeButton>
        <Modal.Title>Подтверждение удаления</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p>
          Вы уверены, что хотите удалить {entityName}{' '}
          <strong>{entityLabel}</strong>?
        </p>
        {relations && Object.values(relations).some(count => count > 0) && (
          <>
            <p>Это также приведёт к <strong>безвозвратному</strong> удалению:</p>
            <ul>
              {Object.entries(relations).map(([key, count]) => {
                if (!count) return null;
                const label = labelMap[key] || [key, key, key];
                return (
                  <li key={key}>
                    {count} {pluralize(count, label)}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Отмена
        </Button>
        <Button variant="danger" onClick={onConfirm} disabled={loading}>
          {loading ? 'Удаление...' : 'Подтвердить удаление'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default ConfirmDeleteModal;
