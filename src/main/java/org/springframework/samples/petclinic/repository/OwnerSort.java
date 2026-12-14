/*
 * Copyright 2024-2026 the original author or authors.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
package org.springframework.samples.petclinic.repository;

import java.util.Locale;
import java.util.Map;
import java.util.Set;

import org.springframework.data.domain.Sort;

/**
 * Parses {@code sort=property,direction} query values for owner listing and
 * maps them to SQL / JPQL ORDER BY fragments (whitelist only).
 */
public final class OwnerSort {

    private static final Set<String> ALLOWED = Set.of(
        "lastName", "firstName", "address", "city", "telephone"
    );

    private static final Map<String, String> SQL_COLUMNS = Map.of(
        "lastName", "last_name",
        "firstName", "first_name",
        "address", "address",
        "city", "city",
        "telephone", "telephone"
    );

    private final String property;
    private final boolean ascending;

    private OwnerSort(String property, boolean ascending) {
        this.property = property;
        this.ascending = ascending;
    }

    /**
     * @param sortParam e.g. {@code lastName,asc} or {@code city,desc}; null/blank/invalid → empty
     */
    public static OwnerSort parse(String sortParam) {
        if (sortParam == null || sortParam.isBlank()) {
            return null;
        }
        String[] parts = sortParam.split(",", 2);
        String property = parts[0].trim();
        if (!ALLOWED.contains(property)) {
            return null;
        }
        boolean ascending = true;
        if (parts.length > 1) {
            String dir = parts[1].trim().toLowerCase(Locale.ROOT);
            if ("desc".equals(dir)) {
                ascending = false;
            } else if (!"asc".equals(dir)) {
                return null;
            }
        }
        return new OwnerSort(property, ascending);
    }

    public String getProperty() {
        return property;
    }

    public boolean isAscending() {
        return ascending;
    }

    public Sort toSpringSort() {
        Sort.Direction direction = ascending ? Sort.Direction.ASC : Sort.Direction.DESC;
        Sort.Order primary = new Sort.Order(direction, property);
        if ("lastName".equals(property)) {
            return Sort.by(primary, new Sort.Order(direction, "firstName"));
        }
        if ("firstName".equals(property)) {
            return Sort.by(primary, new Sort.Order(direction, "lastName"));
        }
        return Sort.by(primary);
    }

    /** JPQL fragment including leading {@code ORDER BY}. */
    public String toJpaOrderBy(String alias) {
        String dir = ascending ? "ASC" : "DESC";
        StringBuilder sb = new StringBuilder(" ORDER BY ");
        sb.append(alias).append('.').append(property).append(' ').append(dir);
        if ("lastName".equals(property)) {
            sb.append(", ").append(alias).append(".firstName ").append(dir);
        } else if ("firstName".equals(property)) {
            sb.append(", ").append(alias).append(".lastName ").append(dir);
        }
        return sb.toString();
    }

    /** SQL fragment including leading {@code ORDER BY}. */
    public String toSqlOrderBy() {
        String dir = ascending ? "ASC" : "DESC";
        String column = SQL_COLUMNS.get(property);
        StringBuilder sb = new StringBuilder(" ORDER BY ");
        sb.append(column).append(' ').append(dir);
        if ("lastName".equals(property)) {
            sb.append(", first_name ").append(dir);
        } else if ("firstName".equals(property)) {
            sb.append(", last_name ").append(dir);
        }
        return sb.toString();
    }
}
