-- Estrutura do banco do Gerenciador de Dispensa (MySQL 8).
-- Pode rodar quantas vezes quiser: só cria o que ainda não existe.
-- `npm run seed` (no backend) aplica este arquivo e cadastra unidades e categorias padrão.

CREATE TABLE IF NOT EXISTS units (
  id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name  VARCHAR(50) NOT NULL,
  short VARCHAR(10) NOT NULL,
  UNIQUE KEY uq_units_name (name),
  UNIQUE KEY uq_units_short (short)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS categories (
  id   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(60) NOT NULL,
  UNIQUE KEY uq_categories_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS items (
  id                  INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name                VARCHAR(100) NOT NULL,
  unit_id             INT UNSIGNED NOT NULL,
  category_id         INT UNSIGNED NULL,
  consumption_per_day DECIMAL(12,3) NOT NULL DEFAULT 0,
  safety_buffer_pct   DECIMAL(6,2)  NOT NULL DEFAULT 10,
  -- se preenchida, substitui consumo/dia × dias do mês no cálculo da lista
  target_monthly_qty  DECIMAL(12,3) NULL,
  created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_items_name (name),
  CONSTRAINT fk_items_unit     FOREIGN KEY (unit_id)     REFERENCES units(id),
  CONSTRAINT fk_items_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- O estoque de um item é a soma das entradas menos a soma das saídas.
CREATE TABLE IF NOT EXISTS stock_movements (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  item_id    INT UNSIGNED NOT NULL,
  type       ENUM('in', 'out') NOT NULL,
  qty        DECIMAL(12,3) NOT NULL,
  note       VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_movements_qty CHECK (qty > 0),
  CONSTRAINT fk_movements_item FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Uma lista por mês; gerar de novo substitui os itens da lista.
CREATE TABLE IF NOT EXISTS shopping_lists (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  year       SMALLINT UNSIGNED NOT NULL,
  month      TINYINT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_shopping_lists_period (year, month)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS shopping_list_items (
  id               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  shopping_list_id INT UNSIGNED NOT NULL,
  item_id          INT UNSIGNED NOT NULL,
  needed_qty       DECIMAL(12,3) NOT NULL,
  UNIQUE KEY uq_list_item (shopping_list_id, item_id),
  CONSTRAINT fk_sli_list FOREIGN KEY (shopping_list_id) REFERENCES shopping_lists(id) ON DELETE CASCADE,
  CONSTRAINT fk_sli_item FOREIGN KEY (item_id)          REFERENCES items(id)          ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
