"""
==============================================================================
MODULE: RECOMMENDER - DỊCH VỤ GỢI Ý CÂY CẢNH CÁ NHÂN HÓA HYBRID (MỘC VIÊN)
Thuật toán: Content-Based Filtering kết hợp Cosine Similarity (Scikit-Learn)
Cơ chế: Hybrid weighting (Khảo sát sở thích 60% + Lịch sử hành vi 40% có Time Decay)
Tác giả: Phạm Văn Lực (DATN)
==============================================================================
"""

import numpy as np
import pandas as pd
from datetime import datetime, timezone
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import MinMaxScaler
from typing import List, Dict, Any, Optional, Set


class PlantRecommender:
    """
    Bộ gợi ý cây cảnh ứng dụng Content-Based Filtering trên ma trận đặc trưng
    sinh học và điều kiện sống của cây cảnh kết hợp mô hình Hybrid:
    - Hồ sơ khảo sát sở thích (Cold-Start Survey Profile)
    - Lịch sử chuỗi sự kiện hành vi có hàm suy giảm thời gian (Exponential Time Decay)
    """

    # Danh mục giá trị chuẩn hóa cho One-Hot Encoding (17 chiều)
    LIGHT_CATEGORIES = ['LOW_LIGHT', 'PARTIAL_SHADE', 'BRIGHT_INDIRECT', 'DIRECT_SUN'] # 4 chiều
    WATER_CATEGORIES = ['LOW', 'MEDIUM', 'HIGH']                                        # 3 chiều
    SPACE_CATEGORIES = ['DESK', 'LIVING_ROOM', 'BALCONY', 'BEDROOM', 'OUTDOOR_GARDEN'] # 5 chiều
    CARE_CATEGORIES = ['EASY', 'MODERATE', 'EXPERT']                                    # 3 chiều
    # 2 chiều nhị phân phụ: is_air_purifying, is_pet_friendly

    # Trọng số sự kiện hành vi người dùng (Implicit & Explicit Feedback)
    EVENT_WEIGHTS = {
        'VIEW_PRODUCT': 1.0,
        'SEARCH': 0.5,
        'FILTER_APPLIED': 0.8,
        'ADD_TO_WISHLIST': 2.0,
        'CLICK_RECOMMENDATION': 2.5,
        'ADD_TO_CART': 3.5,
        'PURCHASE': 5.0,
    }

    def __init__(self):
        self.scaler = MinMaxScaler()

    def build_feature_vector(self, item: Dict[str, Any]) -> np.ndarray:
        """
        Chuyển đổi một sản phẩm cây cảnh thành một vector số học đặc trưng 17 chiều.
        """
        # 1. One-hot cho Ánh sáng (4 chiều)
        light_vec = [1.0 if item.get('light_requirement') == c else 0.0 for c in self.LIGHT_CATEGORIES]

        # 2. One-hot cho Nhu cầu nước (3 chiều)
        water_vec = [1.0 if item.get('water_need') == c else 0.0 for c in self.WATER_CATEGORIES]

        # 3. One-hot cho Không gian (5 chiều)
        space_vec = [1.0 if item.get('placement_space') == c else 0.0 for c in self.SPACE_CATEGORIES]

        # 4. One-hot cho Độ khó chăm sóc (3 chiều)
        care_vec = [1.0 if item.get('care_difficulty') == c else 0.0 for c in self.CARE_CATEGORIES]

        # 5. Đặc tính bổ trợ (Boolean nhị phân: 2 chiều)
        air_purifying = 1.0 if item.get('is_air_purifying', True) else 0.0
        pet_friendly = 1.0 if item.get('is_pet_friendly', False) else 0.0
        extra_vec = [air_purifying, pet_friendly]

        return np.array(light_vec + water_vec + space_vec + care_vec + extra_vec, dtype=float)

    def build_user_survey_vector(self, profile: Dict[str, Any]) -> Optional[np.ndarray]:
        """
        Chuyển đổi hồ sơ khảo sát sở thích người dùng thành vector 17 chiều.
        """
        if not profile or not any(profile.values()):
            return None

        light_pref = profile.get('light_preference')
        light_vec = [1.0 if light_pref == c else 0.0 for c in self.LIGHT_CATEGORIES]

        water_pref = profile.get('water_frequency')
        water_vec = [1.0 if water_pref == c else 0.0 for c in self.WATER_CATEGORIES]

        space_pref = profile.get('target_space')
        space_vec = [1.0 if space_pref == c else 0.0 for c in self.SPACE_CATEGORIES]

        care_pref = profile.get('care_level')
        care_vec = [1.0 if care_pref == c else 0.0 for c in self.CARE_CATEGORIES]

        goal = str(profile.get('primary_goal', '')).upper()
        air_weight = 1.0 if 'AIR' in goal else 0.5
        pet_weight = 1.0 if profile.get('has_pet', False) else 0.0
        extra_vec = [air_weight, pet_weight]

        vec = np.array(light_vec + water_vec + space_vec + care_vec + extra_vec, dtype=float)
        norm = np.linalg.norm(vec)
        return vec / norm if norm > 0 else vec

    def build_behavior_vector_with_time_decay(
        self,
        events: List[Dict[str, Any]],
        plants_map: Dict[str, Dict[str, Any]],
        half_life_days: float = 7.0
    ) -> Optional[np.ndarray]:
        """
        Tích lũy các tương tác hành vi của người dùng kết hợp hàm suy giảm thời gian (Exponential Time Decay):
        decay = (0.5) ** (delta_days / half_life_days)
        weight_eff = base_weight * decay
        """
        if not events:
            return None

        now = datetime.now(timezone.utc)
        product_weights: Dict[str, float] = {}

        for ev in events:
            prod_id = ev.get('productId') or ev.get('product_id')
            if not prod_id or prod_id not in plants_map:
                continue

            event_type = ev.get('eventType') or ev.get('event_type') or 'VIEW_PRODUCT'
            base_weight = self.EVENT_WEIGHTS.get(event_type, 1.0)

            # Tính độ trôi thời gian delta_days
            created_at_raw = ev.get('createdAt') or ev.get('created_at')
            delta_days = 0.0
            if created_at_raw:
                try:
                    if isinstance(created_at_raw, str):
                        # ISO parse
                        dt = datetime.fromisoformat(created_at_raw.replace('Z', '+00:00'))
                    elif isinstance(created_at_raw, (int, float)):
                        dt = datetime.fromtimestamp(created_at_raw / 1000.0, tz=timezone.utc)
                    else:
                        dt = now
                    delta_days = max(0.0, (now - dt).total_seconds() / 86400.0)
                except Exception:
                    delta_days = 0.0

            # Hàm suy giảm thời gian (Time Decay)
            decay_factor = (0.5) ** (delta_days / half_life_days)
            effective_weight = base_weight * decay_factor

            product_weights[prod_id] = product_weights.get(prod_id, 0.0) + effective_weight

        if not product_weights:
            return None

        # Tổng hợp các vector đặc trưng có trọng số
        accumulated_vector = np.zeros(17, dtype=float)
        total_weight = 0.0

        for prod_id, w in product_weights.items():
            plant = plants_map[prod_id]
            plant_vec = self.build_feature_vector(plant)
            accumulated_vector += plant_vec * w
            total_weight += w

        if total_weight > 0:
            accumulated_vector /= total_weight
            norm = np.linalg.norm(accumulated_vector)
            return accumulated_vector / norm if norm > 0 else accumulated_vector

        return None

    def generate_recommendation_reason(
        self,
        plant: Dict[str, Any],
        profile: Optional[Dict[str, Any]] = None,
        recommendation_type: str = 'HYBRID'
    ) -> str:
        """
        Sinh câu giải thích lý do gợi ý tự nhiên, khoa học và minh bạch cho người dùng.
        """
        reasons = []

        if profile:
            if plant.get('placement_space') == profile.get('target_space'):
                space_map = {
                    'DESK': 'vừa vặn bàn làm việc',
                    'LIVING_ROOM': 'sang trọng phòng khách',
                    'BALCONY': 'hợp ban công đón nắng',
                    'BEDROOM': 'an toàn đặt phòng ngủ'
                }
                reasons.append(space_map.get(plant.get('placement_space'), 'hợp không gian'))

            if plant.get('care_difficulty') == 'EASY' and profile.get('care_level') == 'EASY':
                reasons.append('dễ chăm sóc')

            if plant.get('water_need') == 'LOW' and profile.get('water_frequency') == 'LOW':
                reasons.append('ít tốn công tưới nước')

        if plant.get('is_air_purifying', True) and len(reasons) < 2:
            reasons.append('thanh lọc không khí tốt')

        if recommendation_type == 'BEHAVIOR':
            return f"Gợi ý dựa trên thói quen quan tâm gần đây của bạn ({', '.join(reasons[:2])})."
        elif recommendation_type == 'SURVEY':
            return f"Chuẩn theo khảo sát của bạn ({', '.join(reasons[:2])})."
        else:
            if reasons:
                return f"Gợi ý tối ưu vì {', '.join(reasons[:2])}."
            return "Cây cảnh xanh tốt tương thích cao với không gian sống của bạn."

    def recommend_hybrid(
        self,
        user_profile: Optional[Dict[str, Any]],
        behavior_events: Optional[List[Dict[str, Any]]],
        plants_catalog: List[Dict[str, Any]],
        top_n: int = 6,
        exclude_product_ids: Optional[List[str]] = None,
        alpha: float = 0.60
    ) -> List[Dict[str, Any]]:
        """
        Thuật toán Hybrid Recommendation:
        V_hybrid = alpha * V_survey + (1 - alpha) * V_behavior
        với alpha = 0.60 (Khảo sát 60%, Hành vi 40%).
        """
        if not plants_catalog:
            return []

        exclude_set: Set[str] = set(exclude_product_ids or [])
        plants_map = {p['id']: p for p in plants_catalog if 'id' in p}

        # 1. Xây dựng vector khảo sát
        v_survey = self.build_user_survey_vector(user_profile) if user_profile else None

        # 2. Xây dựng vector hành vi có suy giảm thời gian
        v_behavior = self.build_behavior_vector_with_time_decay(behavior_events or [], plants_map)

        # 3. Kết hợp Hybrid
        recommendation_type = 'HYBRID'
        if v_survey is not None and v_behavior is not None:
            v_hybrid = alpha * v_survey + (1.0 - alpha) * v_behavior
            recommendation_type = 'HYBRID'
        elif v_survey is not None:
            v_hybrid = v_survey
            recommendation_type = 'SURVEY'
        elif v_behavior is not None:
            v_hybrid = v_behavior
            recommendation_type = 'BEHAVIOR'
        else:
            # Fallback nếu cả 2 đều trống
            v_hybrid = self.build_user_survey_vector({
                'target_space': 'DESK',
                'light_preference': 'PARTIAL_SHADE',
                'care_level': 'EASY'
            })
            recommendation_type = 'COLD_START'

        # Chuẩn hóa vector người dùng
        norm = np.linalg.norm(v_hybrid)
        if norm > 0:
            v_hybrid = v_hybrid / norm

        # 4. Ma trận đặc trưng cây cảnh (lọc bỏ cây đã mua)
        valid_plants = [p for p in plants_catalog if p.get('id') not in exclude_set]
        if not valid_plants:
            valid_plants = plants_catalog

        plant_vectors = np.array([self.build_feature_vector(p) for p in valid_plants])

        # 5. Tính toán Cosine Similarity
        user_vector_2d = v_hybrid.reshape(1, -1)
        similarities = cosine_similarity(user_vector_2d, plant_vectors)[0]

        scored_plants = []
        for idx, score in enumerate(similarities):
            plant = valid_plants[idx]
            scored_plants.append({
                'product_id': plant.get('id'),
                'name': plant.get('name'),
                'similarity_score': float(np.round(score, 4)),
                'reason': self.generate_recommendation_reason(plant, user_profile, recommendation_type),
                'recommendation_type': recommendation_type,
            })

        # Sắp xếp giảm dần theo điểm tương đồng
        scored_plants.sort(key=lambda x: x['similarity_score'], reverse=True)
        return scored_plants[:top_n]

    def recommend_for_user(
        self,
        user_profile: Dict[str, Any],
        plants_catalog: List[Dict[str, Any]],
        top_n: int = 6
    ) -> List[Dict[str, Any]]:
        """Hàm tương thích phiên bản trước (chỉ dùng Profile khảo sát)"""
        return self.recommend_hybrid(
            user_profile=user_profile,
            behavior_events=None,
            plants_catalog=plants_catalog,
            top_n=top_n,
            alpha=1.0
        )

    def recommend_similar_items(
        self,
        target_plant: Dict[str, Any],
        plants_catalog: List[Dict[str, Any]],
        top_n: int = 4
    ) -> List[Dict[str, Any]]:
        """
        Gợi ý các cây cảnh có đặc tính sinh học và môi trường sống tương tự (Item-to-Item).
        """
        if not plants_catalog:
            return []

        target_vector = self.build_feature_vector(target_plant).reshape(1, -1)
        other_plants = [p for p in plants_catalog if p.get('id') != target_plant.get('id')]
        if not other_plants:
            return []

        other_vectors = np.array([self.build_feature_vector(p) for p in other_plants])
        similarities = cosine_similarity(target_vector, other_vectors)[0]

        scored_plants = []
        for idx, score in enumerate(similarities):
            plant = other_plants[idx]
            scored_plants.append({
                'product_id': plant.get('id'),
                'name': plant.get('name'),
                'similarity_score': float(np.round(score, 4)),
                'reason': f"Có đặc tính sinh thái và nhu cầu nước tương tự {target_plant.get('name')}."
            })

        scored_plants.sort(key=lambda x: x['similarity_score'], reverse=True)
        return scored_plants[:top_n]
