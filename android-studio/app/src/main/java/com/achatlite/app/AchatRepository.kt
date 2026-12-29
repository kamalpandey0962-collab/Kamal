package com.achatlite.app

import android.net.Uri
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.storage.FirebaseStorage
import kotlinx.coroutines.tasks.await
import java.util.UUID

/**
 * Firebase repository for Achat Lite v1.02.01 (Auth, Firestore, Storage).
 * IMPORTANT: Strictly NO kick-out and NO mute operations are included.
 */
class AchatRepository(
    private val auth: FirebaseAuth = FirebaseAuth.getInstance(),
    private val db: FirebaseFirestore = FirebaseFirestore.getInstance("ai-studio-bb1be789-bfd1-4d92-8ce8-b3ac12016dab"),
    private val storage: FirebaseStorage = FirebaseStorage.getInstance()
) {
    suspend fun uploadProfilePhoto(uid: String, imageUri: Uri): String {
        val ref = storage.reference.child("profile_photos/$uid/${UUID.randomUUID()}.jpg")
        ref.putFile(imageUri).await()
        return ref.downloadUrl.await().toString()
    }

    suspend fun takeSeat(room: Room, seatIndex: Int, user: UserPublic) {
        val seatRef = db.collection("rooms").document(room.id)
            .collection("seats").document(seatIndex.toString())
        val role = when {
            user.uid == room.ownerId -> "owner"
            room.adminUids.contains(user.uid) -> "admin"
            else -> "guest"
        }
        db.runTransaction { tx ->
            val snap = tx.get(seatRef)
            val currentOccupant = snap.getString("occupantUid") ?: ""
            if (currentOccupant.isNotEmpty() && currentOccupant != user.uid) {
                throw IllegalStateException("Seat already occupied")
            }
            tx.set(
                seatRef,
                mapOf(
                    "seatIndex" to seatIndex,
                    "occupantUid" to user.uid,
                    "occupantName" to user.displayName,
                    "occupantUniqueId" to user.uniqueId,
                    "occupantPhoto" to user.photoURL,
                    "occupantOfficial" to user.isOfficial,
                    "occupantVipTier" to user.vipTier,
                    "isSpeaking" to false,
                    "role" to role,
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            )
        }.await()
    }

    suspend fun leaveOwnSeat(roomId: String, seatIndex: Int) {
        val seatRef = db.collection("rooms").document(roomId)
            .collection("seats").document(seatIndex.toString())
        seatRef.update(
            mapOf(
                "occupantUid" to "",
                "occupantName" to "",
                "occupantUniqueId" to "",
                "occupantPhoto" to "",
                "occupantOfficial" to false,
                "occupantVipTier" to 0,
                "isSpeaking" to false,
                "role" to "guest",
                "updatedAt" to FieldValue.serverTimestamp()
            )
        ).await()
    }

    suspend fun submitOfficialApplication(user: UserPublic, category: String, languages: String, bio: String) {
        val appId = "oapp_${System.currentTimeMillis()}"
        db.collection("officialApplications").document(appId).set(
            mapOf(
                "id" to appId,
                "userId" to user.uid,
                "uniqueId" to user.uniqueId,
                "applicantName" to user.displayName,
                "photoURL" to user.photoURL,
                "category" to category,
                "languages" to languages,
                "bio" to bio,
                "status" to "pending",
                "reviewNote" to "",
                "reviewedBy" to "",
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            )
        ).await()
    }

    suspend fun sendRoomMessage(roomId: String, user: UserPublic, text: String, type: String = "chat") {
        val msgId = "msg_${System.currentTimeMillis()}_${UUID.randomUUID().toString().take(6)}"
        db.collection("rooms").document(roomId)
            .collection("messages").document(msgId).set(
                mapOf(
                    "id" to msgId,
                    "roomId" to roomId,
                    "senderId" to user.uid,
                    "senderName" to user.displayName,
                    "senderUniqueId" to user.uniqueId,
                    "senderPhoto" to user.photoURL,
                    "senderOfficial" to user.isOfficial,
                    "senderVipTier" to user.vipTier,
                    "type" to type,
                    "text" to text.take(500),
                    "createdAt" to FieldValue.serverTimestamp()
                )
            ).await()
    }
}
