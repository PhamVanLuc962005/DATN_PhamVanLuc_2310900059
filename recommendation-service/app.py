"""
==============================================================================
FASTAPI APPLICATION - MICROSERVICE GỢI Ý CÂY CẢNH CÁ NHÂN HÓA HYBRID (MỘC VIÊN)
Cung cấp REST API nội bộ cho Node.js Backend
Thuật toán: Content-Based Filtering + Cosine Similarity (Scikit-Learn)
Tác giả: Phạm Văn Lực (DATN)
==============================================================================
"""

import os
from typing import List, Dict, Any, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from dotenv import load_dotenv

from recommender import PlantRecommender

load_dotenv()

app = FastAPI(
    title="Mộc Viên Plant Hybrid Recommendation Service",
    description="Microservice ứng dụng Scikit-Learn tính toán Cosine Similarity Hybrid kết hợp Khảo sát & Hành vi có Time Decay",
    version="2.0.0"
)

# Cấu hình CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Khởi tạo instance Recommender
recommender = PlantRecommender()


# ==============================================================================
# PYDANTIC SCHEMAS (DATA VALIDATION)
# ==============================================================================

class PlantItem(BaseModel):
    id: str
    name: str
    light_requirement: str = Field(..., description="LOW_LIGHT, PARTIAL_SHADE, BRIGHT_INDIRECT, DIRECT_SUN")
    water_need: str = Field(..., description="LOW, MEDIUM, HIGH")
    placement_space: str = Field(..., description="DESK, LIVING_ROOM, BALCONY, BEDROOM, OUTDOOR_GARDEN")
    care_difficulty: str = Field(..., description="EASY, MODERATE, EXPERT")
    is_air_purifying: Optional[bool] = True
    is_pet_friendly: Optional[bool] = False
    price: Optional[float] = 0.0


class UserProfile(BaseModel):
    user_id: Optional[str] = None
    light_preference: Optional[str] = "PARTIAL_SHADE"
    water_frequency: Optional[str] = "MEDIUM"
    target_space: Optional[str] = "DESK"
    care_level: Optional[str] = "EASY"
    primary_goal: Optional[str] = "DECORATION"
    has_pet: Optional[bool] = False


class BehaviorEventItem(BaseModel):
    productId: Optional[str] = None
    product_id: Optional[str] = None
    eventType: Optional[str] = "VIEW_PRODUCT"
    event_type: Optional[str] = None
    createdAt: Optional[Any] = None
    created_at: Optional[Any] = None


class UserRecommendationRequest(BaseModel):
    user_profile: UserProfile
    catalog: List[PlantItem]
    top_n: Optional[int] = 6


class HybridRecommendationRequest(BaseModel):
    user_profile: Optional[UserProfile] = None
    behavior_events: Optional[List[BehaviorEventItem]] = []
    catalog: List[PlantItem]
    top_n: Optional[int] = 6
    exclude_product_ids: Optional[List[str]] = []
    alpha: Optional[float] = 0.60


class SimilarItemRequest(BaseModel):
    target_plant: PlantItem
    catalog: List[PlantItem]
    top_n: Optional[int] = 4


class RecommendedItem(BaseModel):
    product_id: str
    name: str
    similarity_score: float
    reason: str
    recommendation_type: Optional[str] = "HYBRID"


class RecommendationResponse(BaseModel):
    success: bool
    count: int
    algorithm: str = "Content-Based Filtering (Cosine Similarity) with Time Decay"
    data: List[RecommendedItem]


# ==============================================================================
# API ENDPOINTS
# ==============================================================================

@app.get("/")
def root():
    return {
        "service": "Mộc Viên Plant Hybrid Recommendation Engine",
        "author": "Phạm Văn Lực (DATN)",
        "tech_stack": "Python + Scikit-Learn + FastAPI",
        "algorithm": "Hybrid Model (Survey 60% + Behavior 40% with Exponential Time Decay)",
        "status": "Running",
        "docs_url": "/docs"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "model_loaded": True,
        "engine": "Scikit-learn Pairwise Cosine Similarity",
        "features_dimension": 17,
        "time_decay_half_life": "7 days"
    }


@app.post("/api/recommend/hybrid", response_model=RecommendationResponse)
def get_hybrid_recommendations(payload: HybridRecommendationRequest):
    """
    GỢI Ý CÁ NHÂN HÓA NÂNG CAO HYBRID:
    Kết hợp Vector Khảo sát (60%) + Vector Hành vi người dùng có Time Decay (40%)
    đồng thời loại bỏ các sản phẩm vừa mới mua gần đây (exclude_product_ids).
    """
    try:
        profile_dict = payload.user_profile.model_dump() if payload.user_profile else None
        events_dicts = [e.model_dump() for e in (payload.behavior_events or [])]
        catalog_dicts = [p.model_dump() for p in payload.catalog]

        results = recommender.recommend_hybrid(
            user_profile=profile_dict,
            behavior_events=events_dicts,
            plants_catalog=catalog_dicts,
            top_n=payload.top_n or 6,
            exclude_product_ids=payload.exclude_product_ids or [],
            alpha=payload.alpha if payload.alpha is not None else 0.60
        )

        return RecommendationResponse(
            success=True,
            count=len(results),
            data=results
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi tính toán mô hình Hybrid: {str(e)}")


@app.post("/api/recommend/user", response_model=RecommendationResponse)
def get_user_recommendations(payload: UserRecommendationRequest):
    """
    Gợi ý cá nhân hóa dựa trên hồ sơ khảo sát sở thích (Cold-Start Resolution).
    """
    try:
        profile_dict = payload.user_profile.model_dump()
        catalog_dicts = [p.model_dump() for p in payload.catalog]

        results = recommender.recommend_for_user(
            user_profile=profile_dict,
            plants_catalog=catalog_dicts,
            top_n=payload.top_n or 6
        )

        return RecommendationResponse(
            success=True,
            count=len(results),
            data=results
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi tính toán gợi ý khảo sát: {str(e)}")


@app.post("/api/recommend/similar", response_model=RecommendationResponse)
def get_similar_plants(payload: SimilarItemRequest):
    """
    Gợi ý các cây cảnh tương tự (Item-to-Item) dựa trên đặc tính sinh học.
    """
    try:
        target_dict = payload.target_plant.model_dump()
        catalog_dicts = [p.model_dump() for p in payload.catalog]

        results = recommender.recommend_similar_items(
            target_plant=target_dict,
            plants_catalog=catalog_dicts,
            top_n=payload.top_n or 4
        )

        return RecommendationResponse(
            success=True,
            count=len(results),
            data=results
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi tính toán sản phẩm tương tự: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    host = os.getenv("HOST", "127.0.0.1")
    port = int(os.getenv("PORT", 8002))
    print(f"🌱 Mộc Viên Hybrid Recommendation Service khởi chạy tại: http://{host}:{port}")
    print(f"📖 Swagger Docs: http://{host}:{port}/docs")
    uvicorn.run("app:app", host=host, port=port, reload=True)
