package com.achatlite.app

import com.google.firebase.Timestamp

/**
 * Shared Kotlin data models matching firebase-blueprint.json.
 * Open-room invariant: strictly NO kick-out and NO mute fields exist.
 */
data class UserPublic(
    val uid: String = "",
    val uniqueId: String = "",
    val displayName: String = "",
    val photoURL: String = "",
    val bio: String = "",
    val language: String = "en",
    val isOfficial: Boolean = false,
    val officialCategory: String = "",
    val vipTier: Int = 0,
    val vipExpiresAt: Timestamp? = null,
    val coins: Long = 100,
    val giftsSent: Long = 0,
    val giftsReceived: Long = 0,
    val createdAt: Timestamp? = null,
    val updatedAt: Timestamp? = null
)

data class Room(
    val id: String = "",
    val title: String = "",
    val category: String = "Truth & Dare",
    val theme: String = "royal",
    val ownerId: String = "",
    val ownerName: String = "",
    val ownerUniqueId: String = "",
    val ownerPhoto: String = "",
    val ownerOfficial: Boolean = false,
    val ownerVipTier: Int = 0,
    val adminUids: List<String> = emptyList(),
    val isPrivate: Boolean = false,
    val accessCode: String = "",
    val maxSeats: Int = 8,
    val listenerCount: Int = 0,
    val announcement: String = "Welcome! Open room — no kick-out & no mute.",
    val status: String = "active"
)

data class RoomSeat(
    val seatIndex: Int = 0,
    val occupantUid: String = "",
    val occupantName: String = "",
    val occupantUniqueId: String = "",
    val occupantPhoto: String = "",
    val occupantOfficial: Boolean = false,
    val occupantVipTier: Int = 0,
    val isSpeaking: Boolean = false,
    val role: String = "guest"
)

data class RoomMessage(
    val id: String = "",
    val roomId: String = "",
    val senderId: String = "",
    val senderName: String = "",
    val senderUniqueId: String = "",
    val senderOfficial: Boolean = false,
    val senderVipTier: Int = 0,
    val type: String = "chat",
    val text: String = "",
    val createdAt: Timestamp? = null
)

data class GiftItem(
    val id: String = "",
    val name: String = "",
    val nameHi: String = "",
    val icon: String = "Heart",
    val color: String = "#7C3AED",
    val coins: Long = 10,
    val active: Boolean = true,
    val sortOrder: Int = 1
)

data class OfficialApplication(
    val id: String = "",
    val userId: String = "",
    val uniqueId: String = "",
    val applicantName: String = "",
    val category: String = "Host",
    val languages: String = "Hindi, English",
    val bio: String = "",
    val status: String = "pending",
    val reviewNote: String = ""
)

data class SupportReport(
    val id: String = "",
    val userId: String = "",
    val userName: String = "",
    val category: String = "Technical",
    val subject: String = "",
    val message: String = "",
    val status: String = "open",
    val adminReply: String = ""
)
